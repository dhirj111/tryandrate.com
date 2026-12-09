import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import mongoose from "mongoose";
import sharp from "sharp";
import { connectDB, getGridFSBucket } from "./db";
import { getEnv } from "./env";

export interface StoredFileResult {
  storageKey: string;
  sizeBytes: number;
}

/**
 * Abstraction over media storage so the app can store processed WebP images
 * either in MongoDB GridFS (default, works on stateless hosts like Voroa) or
 * on a local persistent disk via STORAGE_DRIVER=disk.
 */
export interface StorageDriver {
  readonly name: "gridfs" | "disk";
  put(key: string, buffer: Buffer, contentType: string): Promise<StoredFileResult>;
  get(key: string): Promise<{ buffer: Buffer; contentType: string } | null>;
  delete(key: string): Promise<void>;
}

class GridFSStorageDriver implements StorageDriver {
  readonly name = "gridfs" as const;

  async put(key: string, buffer: Buffer, contentType: string): Promise<StoredFileResult> {
    await connectDB();
    const bucket = getGridFSBucket();

    // Replace any old chunks with the same filename so we don't orphan data.
    const existing = await bucket.find({ filename: key }).toArray();
    for (const file of existing) {
      await bucket.delete(file._id);
    }

    await new Promise<void>((resolve, reject) => {
      const uploadStream = bucket.openUploadStream(key, {
        metadata: { contentType },
      });
      uploadStream.on("error", reject);
      uploadStream.on("finish", () => resolve());
      Readable.from(buffer).pipe(uploadStream);
    });

    return { storageKey: key, sizeBytes: buffer.byteLength };
  }

  async get(key: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    await connectDB();
    const bucket = getGridFSBucket();
    const files = await bucket.find({ filename: key }).limit(1).toArray();
    if (!files.length) return null;

    const fileDoc = files[0];
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const stream = bucket.openDownloadStream(fileDoc._id);
      stream.on("data", (chunk: Buffer) => chunks.push(chunk));
      stream.on("error", reject);
      stream.on("end", () => resolve());
    });

    const contentType =
      (fileDoc.metadata?.contentType as string | undefined) ?? "image/webp";
    return { buffer: Buffer.concat(chunks), contentType };
  }

  async delete(key: string): Promise<void> {
    await connectDB();
    const bucket = getGridFSBucket();
    const files = await bucket.find({ filename: key }).toArray();
    for (const file of files) {
      await bucket.delete(file._id);
    }
  }
}

class DiskStorageDriver implements StorageDriver {
  readonly name = "disk" as const;
  private uploadDir: string;

  constructor(uploadDir: string) {
    this.uploadDir = path.resolve(uploadDir);
  }

  private safePath(key: string): string {
    const sanitized = key.replace(/[^a-zA-Z0-9._-]/g, "_");
    const resolved = path.resolve(this.uploadDir, sanitized);
    if (!resolved.startsWith(this.uploadDir)) {
      throw new Error("Invalid storage key");
    }
    return resolved;
  }

  async put(key: string, buffer: Buffer): Promise<StoredFileResult> {
    await fs.mkdir(this.uploadDir, { recursive: true });
    const target = this.safePath(key);
    await fs.writeFile(target, buffer);
    return { storageKey: key, sizeBytes: buffer.byteLength };
  }

  async get(key: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    try {
      const target = this.safePath(key);
      const buffer = await fs.readFile(target);
      return { buffer, contentType: "image/webp" };
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      const target = this.safePath(key);
      await fs.unlink(target);
    } catch {
      // Ignore missing files on delete
    }
  }
}

export function getStorageDriver(): StorageDriver {
  const env = getEnv();
  if (env.STORAGE_DRIVER === "disk") {
    return new DiskStorageDriver(env.UPLOAD_DIR);
  }
  return new GridFSStorageDriver();
}

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

/**
 * Validates image file signature (magic bytes) rather than trusting file extensions.
 */
export function detectImageSignature(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  // GIF: GIF87a or GIF89a
  const header6 = buf.subarray(0, 6).toString("ascii");
  if (header6 === "GIF87a" || header6 === "GIF89a") {
    return "image/gif";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // AVIF: ....ftypavif
  if (
    buf.subarray(4, 8).toString("ascii") === "ftyp" &&
    buf.subarray(8, 12).toString("ascii").startsWith("avif")
  ) {
    return "image/avif";
  }
  return null;
}

export interface ProcessedVariant {
  buffer: Buffer;
  width: number;
  height: number;
  sizeBytes: number;
}

const TARGET_WIDTHS = {
  thumb: 400,
  medium: 800,
  large: 1400,
} as const;

/**
 * Strips EXIF metadata, resizes into responsive WebP variants, and returns buffers + dimensions.
 */
export async function processImageToWebp(input: Buffer): Promise<{
  originalWidth: number;
  originalHeight: number;
  variants: Record<"thumb" | "medium" | "large", ProcessedVariant>;
}> {
  const base = sharp(input, { failOn: "error" }).rotate();
  const meta = await base.metadata();
  const originalWidth = meta.width ?? 800;
  const originalHeight = meta.height ?? 600;

  const makeVariant = async (maxWidth: number): Promise<ProcessedVariant> => {
    const pipeline = sharp(input, { failOn: "error" })
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 82 });
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    return {
      buffer: data,
      width: info.width,
      height: info.height,
      sizeBytes: data.byteLength,
    };
  };

  const [thumb, medium, large] = await Promise.all([
    makeVariant(TARGET_WIDTHS.thumb),
    makeVariant(TARGET_WIDTHS.medium),
    makeVariant(TARGET_WIDTHS.large),
  ]);

  return {
    originalWidth,
    originalHeight,
    variants: { thumb, medium, large },
  };
}

/**
 * Returns GridFS media storage usage in bytes against Atlas M0 512 MB limit.
 */
export async function getGridFSUsageStats(): Promise<{
  usedBytes: number;
  limitBytes: number;
  fileCount: number;
}> {
  const limitBytes = 512 * 1024 * 1024;
  await connectDB();
  const db = mongoose.connection.db;
  if (!db) return { usedBytes: 0, limitBytes, fileCount: 0 };

  const filesCol = db.collection("media.files");
  const agg = await filesCol
    .aggregate([
      {
        $group: {
          _id: null,
          totalBytes: { $sum: "$length" },
          count: { $sum: 1 },
        },
      },
    ])
    .toArray();

  if (!agg.length) return { usedBytes: 0, limitBytes, fileCount: 0 };
  return {
    usedBytes: Number(agg[0].totalBytes ?? 0),
    limitBytes,
    fileCount: Number(agg[0].count ?? 0),
  };
}

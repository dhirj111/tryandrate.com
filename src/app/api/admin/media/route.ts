import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Media } from "@/models/Media";
import {
  ALLOWED_IMAGE_MIMES,
  detectImageSignature,
  getStorageDriver,
  processImageToWebp,
} from "@/lib/storage";
import { logger } from "@/lib/logger";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB limit

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const docs = await Media.find({}).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({
    media: docs.map((m) => ({
      id: String(m._id),
      originalName: m.originalName,
      altText: m.altText,
      caption: m.caption,
      width: m.width,
      height: m.height,
      totalBytes: m.totalBytes,
      createdAt: m.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") ?? "").trim().slice(0, 300);
    const caption = String(formData.get("caption") ?? "").trim().slice(0, 500);

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 8 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Validate actual file signature (magic bytes), never trust filename extension
    const detectedMime = detectImageSignature(buffer);
    if (!detectedMime || !ALLOWED_IMAGE_MIMES.has(detectedMime)) {
      return NextResponse.json(
        { error: "Invalid image file signature. Allowed formats: JPEG, PNG, WebP, GIF, AVIF." },
        { status: 400 }
      );
    }

    const processed = await processImageToWebp(buffer);
    const driver = getStorageDriver();
    const baseKey = crypto.randomBytes(12).toString("hex");

    const [thumbRes, medRes, largeRes] = await Promise.all([
      driver.put(`${baseKey}-thumb.webp`, processed.variants.thumb.buffer, "image/webp"),
      driver.put(`${baseKey}-medium.webp`, processed.variants.medium.buffer, "image/webp"),
      driver.put(`${baseKey}-large.webp`, processed.variants.large.buffer, "image/webp"),
    ]);

    const totalBytes = thumbRes.sizeBytes + medRes.sizeBytes + largeRes.sizeBytes;

    await connectDB();
    const doc = await Media.create({
      originalName: file.name.slice(0, 200),
      mimeType: "image/webp",
      altText,
      caption,
      width: processed.originalWidth,
      height: processed.originalHeight,
      driver: driver.name,
      totalBytes,
      variants: {
        thumb: {
          storageKey: thumbRes.storageKey,
          width: processed.variants.thumb.width,
          height: processed.variants.thumb.height,
          sizeBytes: thumbRes.sizeBytes,
        },
        medium: {
          storageKey: medRes.storageKey,
          width: processed.variants.medium.width,
          height: processed.variants.medium.height,
          sizeBytes: medRes.sizeBytes,
        },
        large: {
          storageKey: largeRes.storageKey,
          width: processed.variants.large.width,
          height: processed.variants.large.height,
          sizeBytes: largeRes.sizeBytes,
        },
      },
    });

    logger.info("Media uploaded", { id: String(doc._id), totalBytes });
    return NextResponse.json(
      {
        ok: true,
        media: {
          id: String(doc._id),
          originalName: doc.originalName,
          altText: doc.altText,
          caption: doc.caption,
          width: doc.width,
          height: doc.height,
          totalBytes: doc.totalBytes,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    logger.error("Media upload error", err);
    return NextResponse.json(
      { error: "Failed to process image upload." },
      { status: 400 }
    );
  }
}

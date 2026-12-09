import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Media, type MediaSizeName } from "@/models/Media";
import { getStorageDriver } from "@/lib/storage";

const ALLOWED_SIZES = new Set<MediaSizeName>(["thumb", "medium", "large"]);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string; size: string }> }
) {
  const { id, size } = await context.params;

  if (!mongoose.isValidObjectId(id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const sizeName = size.replace(/\.webp$/i, "") as MediaSizeName;
  if (!ALLOWED_SIZES.has(sizeName)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const etag = `"media-${id}-${sizeName}"`;
  const ifNoneMatch = request.headers.get("if-none-match");
  if (ifNoneMatch === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  await connectDB();
  const doc = await Media.findById(id).lean();
  if (!doc) {
    return new NextResponse("Not found", { status: 404 });
  }

  const variant = doc.variants?.[sizeName];
  if (!variant) {
    return new NextResponse("Not found", { status: 404 });
  }

  const driver = getStorageDriver();
  const file = await driver.get(variant.storageKey);
  if (!file) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.contentType || "image/webp",
      "Content-Length": String(file.buffer.byteLength),
      ETag: etag,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

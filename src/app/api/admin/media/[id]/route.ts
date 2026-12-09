import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Media } from "@/models/Media";
import { getStorageDriver } from "@/lib/storage";

const patchMediaSchema = z.object({
  altText: z.string().trim().max(300).optional(),
  caption: z.string().trim().max(500).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchMediaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await connectDB();
  const updated = await Media.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true }
  ).lean();
  if (!updated) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, media: { ...updated, id: String(updated._id) } });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  await connectDB();
  const doc = await Media.findByIdAndDelete(id).lean();
  if (!doc) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  const driver = getStorageDriver();
  await Promise.all([
    driver.delete(doc.variants.thumb.storageKey),
    driver.delete(doc.variants.medium.storageKey),
    driver.delete(doc.variants.large.storageKey),
  ]);

  return NextResponse.json({ ok: true });
}

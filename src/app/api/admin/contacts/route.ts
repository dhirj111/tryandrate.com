import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ContactSubmission } from "@/models/ContactSubmission";

const patchSchema = z.object({
  id: z.string().refine((v) => mongoose.isValidObjectId(v)),
  status: z.enum(["unread", "read", "archived"]),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const docs = await ContactSubmission.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    submissions: docs.map((s) => ({
      id: String(s._id),
      name: s.name,
      email: s.email,
      subject: s.subject,
      message: s.message,
      status: s.status,
      createdAt: s.createdAt,
    })),
  });
}

export async function PATCH(request: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  await connectDB();
  await ContactSubmission.findByIdAndUpdate(parsed.data.id, {
    $set: { status: parsed.data.status },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  await connectDB();
  await ContactSubmission.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AuthorProfile } from "@/models/AuthorProfile";

const authorSchema = z.object({
  slug: z.string().trim().min(1).max(80).default("editorial"),
  name: z.string().trim().min(1).max(120),
  role: z.string().trim().max(100).default("Editor"),
  bio: z.string().trim().max(2000).default(""),
  photoMediaId: z.string().nullable().optional(),
  links: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: z.string().trim().url(),
      })
    )
    .max(10)
    .default([]),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const doc = await AuthorProfile.findOne({ slug: "editorial" }).lean();
  return NextResponse.json({
    author: doc ?? {
      slug: "editorial",
      name: "",
      role: "Editor",
      bio: "",
      photoMediaId: null,
      links: [],
    },
  });
}

export async function PUT(request: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = authorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid author profile" },
      { status: 400 }
    );
  }

  await connectDB();
  const doc = await AuthorProfile.findOneAndUpdate(
    { slug: parsed.data.slug.toLowerCase() },
    { $set: parsed.data },
    { upsert: true, new: true }
  ).lean();

  revalidateTag("author-profile", "max");
  revalidatePath(`/author/${parsed.data.slug.toLowerCase()}`);

  return NextResponse.json({ ok: true, author: doc });
}

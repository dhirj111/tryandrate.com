import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Article } from "@/models/Article";
import {
  estimateReadingTimeMinutes,
  sanitizeArticleHtml,
} from "@/lib/sanitize";
import { logger } from "@/lib/logger";

const createArticleSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  excerpt: z.string().trim().max(500).default(""),
  contentHtml: z.string().default(""),
  status: z.enum(["draft", "scheduled", "published"]).default("draft"),
  publishAt: z.string().datetime().nullable().optional(),
  categoryName: z.string().trim().min(1).max(80).default("Guides"),
  categorySlug: z.string().trim().min(1).max(80).default("guides"),
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
  authorSlug: z.string().trim().min(1).max(80).default("editorial"),
  featuredImageId: z.string().nullable().optional(),
  featuredImageAlt: z.string().trim().max(300).default(""),
  socialImageId: z.string().nullable().optional(),
  seoTitle: z.string().trim().max(160).default(""),
  metaDescription: z.string().trim().max(320).default(""),
  canonicalUrl: z.string().trim().max(500).default(""),
  focusKeyword: z.string().trim().max(100).default(""),
  noindex: z.boolean().default(false),
  featuredOrder: z.number().int().nullable().optional(),
  isFeaturedGuide: z.boolean().default(false),
});

export async function GET(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();

  const filter: Record<string, unknown> = {};
  if (status && ["draft", "scheduled", "published"].includes(status)) {
    filter.status = status;
  }
  if (q) {
    filter.$or = [
      { title: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      { slug: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
    ];
  }

  const docs = await Article.find(filter)
    .select("-revisions -contentHtml")
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    articles: docs.map((d) => ({
      id: String(d._id),
      title: d.title,
      slug: d.slug,
      status: d.status,
      categoryName: d.categoryName,
      categorySlug: d.categorySlug,
      publishedAt: d.publishedAt,
      publishAt: d.publishAt,
      updatedAt: d.updatedAt,
      isFeaturedGuide: d.isFeaturedGuide,
      featuredOrder: d.featuredOrder,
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

  const body = await request.json().catch(() => null);
  const parsed = createArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid article data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.featuredImageId && !data.featuredImageAlt.trim()) {
    return NextResponse.json(
      { error: "Featured image alt text is required when a featured image is selected." },
      { status: 400 }
    );
  }

  await connectDB();
  const existing = await Article.findOne({ slug: data.slug }).lean();
  if (existing) {
    return NextResponse.json(
      { error: "An article with this slug already exists." },
      { status: 409 }
    );
  }

  const cleanHtml = sanitizeArticleHtml(data.contentHtml);
  const readingTimeMinutes = estimateReadingTimeMinutes(cleanHtml);
  const now = new Date();

  const doc = await Article.create({
    ...data,
    contentHtml: cleanHtml,
    readingTimeMinutes,
    publishAt: data.publishAt ? new Date(data.publishAt) : null,
    publishedAt: data.status === "published" ? now : null,
    revisions: [
      {
        title: data.title,
        excerpt: data.excerpt,
        contentHtml: cleanHtml,
        savedAt: now,
        note: "Initial creation",
      },
    ],
  });

  revalidateTag("articles", "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${doc.slug}`);
  revalidatePath(`/category/${doc.categorySlug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");

  logger.info("Article created", { id: String(doc._id), slug: doc.slug });
  return NextResponse.json({ ok: true, id: String(doc._id), slug: doc.slug }, { status: 201 });
}

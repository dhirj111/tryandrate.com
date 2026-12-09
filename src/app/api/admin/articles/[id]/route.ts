import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Article } from "@/models/Article";
import { Redirect } from "@/models/Redirect";
import {
  estimateReadingTimeMinutes,
  sanitizeArticleHtml,
} from "@/lib/sanitize";
import { logger } from "@/lib/logger";

const patchArticleSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  excerpt: z.string().trim().max(500).optional(),
  contentHtml: z.string().optional(),
  status: z.enum(["draft", "scheduled", "published"]).optional(),
  publishAt: z.string().datetime().nullable().optional(),
  categoryName: z.string().trim().min(1).max(80).optional(),
  categorySlug: z.string().trim().min(1).max(80).optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  authorSlug: z.string().trim().min(1).max(80).optional(),
  featuredImageId: z.string().nullable().optional(),
  featuredImageAlt: z.string().trim().max(300).optional(),
  socialImageId: z.string().nullable().optional(),
  seoTitle: z.string().trim().max(160).optional(),
  metaDescription: z.string().trim().max(320).optional(),
  canonicalUrl: z.string().trim().max(500).optional(),
  focusKeyword: z.string().trim().max(100).optional(),
  noindex: z.boolean().optional(),
  featuredOrder: z.number().int().nullable().optional(),
  isFeaturedGuide: z.boolean().optional(),
  saveRevision: z.boolean().optional(),
  revisionNote: z.string().max(120).optional(),
  restoreRevisionIndex: z.number().int().min(0).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid article ID" }, { status: 400 });
  }

  await connectDB();
  const doc = await Article.findById(id).lean();
  if (!doc) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  return NextResponse.json({
    article: {
      ...doc,
      id: String(doc._id),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid article ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
      { status: 400 }
    );
  }

  await connectDB();
  const doc = await Article.findById(id).exec();
  if (!doc) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const d = parsed.data;

  // Restore revision if requested
  if (d.restoreRevisionIndex !== undefined) {
    const rev = doc.revisions[d.restoreRevisionIndex];
    if (!rev) {
      return NextResponse.json({ error: "Revision not found" }, { status: 404 });
    }
    doc.title = rev.title;
    doc.excerpt = rev.excerpt;
    doc.contentHtml = sanitizeArticleHtml(rev.contentHtml);
    doc.readingTimeMinutes = estimateReadingTimeMinutes(doc.contentHtml);
    doc.revisions.push({
      title: doc.title,
      excerpt: doc.excerpt,
      contentHtml: doc.contentHtml,
      savedAt: new Date(),
      note: `Restored from revision #${d.restoreRevisionIndex + 1}`,
    });
  } else {
    const oldSlug = doc.slug;
    if (d.slug && d.slug !== oldSlug) {
      const conflict = await Article.findOne({ slug: d.slug, _id: { $ne: doc._id } }).lean();
      if (conflict) {
        return NextResponse.json({ error: "Slug is already in use." }, { status: 409 });
      }
      // Create 301 redirect from old slug to new slug
      await Redirect.findOneAndUpdate(
        { fromSlug: oldSlug },
        { $set: { toSlug: d.slug, statusCode: 301 } },
        { upsert: true }
      );
      doc.slug = d.slug;
    }

    if (d.title !== undefined) doc.title = d.title;
    if (d.excerpt !== undefined) doc.excerpt = d.excerpt;
    if (d.contentHtml !== undefined) {
      doc.contentHtml = sanitizeArticleHtml(d.contentHtml);
      doc.readingTimeMinutes = estimateReadingTimeMinutes(doc.contentHtml);
    }
    if (d.status !== undefined) {
      doc.status = d.status;
      if (d.status === "published" && !doc.publishedAt) {
        doc.publishedAt = new Date();
      }
    }
    if (d.publishAt !== undefined) {
      doc.publishAt = d.publishAt ? new Date(d.publishAt) : null;
    }
    if (d.categoryName !== undefined) doc.categoryName = d.categoryName;
    if (d.categorySlug !== undefined) doc.categorySlug = d.categorySlug;
    if (d.tags !== undefined) doc.tags = d.tags;
    if (d.authorSlug !== undefined) doc.authorSlug = d.authorSlug;
    if (d.featuredImageId !== undefined) doc.featuredImageId = d.featuredImageId;
    if (d.featuredImageAlt !== undefined) doc.featuredImageAlt = d.featuredImageAlt;
    if (d.socialImageId !== undefined) doc.socialImageId = d.socialImageId;
    if (d.seoTitle !== undefined) doc.seoTitle = d.seoTitle;
    if (d.metaDescription !== undefined) doc.metaDescription = d.metaDescription;
    if (d.canonicalUrl !== undefined) doc.canonicalUrl = d.canonicalUrl;
    if (d.focusKeyword !== undefined) doc.focusKeyword = d.focusKeyword;
    if (d.noindex !== undefined) doc.noindex = d.noindex;
    if (d.featuredOrder !== undefined) doc.featuredOrder = d.featuredOrder;
    if (d.isFeaturedGuide !== undefined) doc.isFeaturedGuide = d.isFeaturedGuide;

    if (doc.featuredImageId && !doc.featuredImageAlt.trim()) {
      return NextResponse.json(
        { error: "Featured image alt text is required." },
        { status: 400 }
      );
    }

    if (d.saveRevision !== false) {
      doc.revisions.push({
        title: doc.title,
        excerpt: doc.excerpt,
        contentHtml: doc.contentHtml,
        savedAt: new Date(),
        note: d.revisionNote || "Saved edit",
      });
      if (doc.revisions.length > 25) {
        doc.revisions = doc.revisions.slice(-25);
      }
    }
  }

  await doc.save();

  revalidateTag("articles", "max");
  revalidateTag(`article:${doc.slug}`, "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${doc.slug}`);
  revalidatePath(`/category/${doc.categorySlug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");

  logger.info("Article updated", { id: String(doc._id), slug: doc.slug });
  return NextResponse.json({
    ok: true,
    article: { ...doc.toObject(), id: String(doc._id) },
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid article ID" }, { status: 400 });
  }

  await connectDB();
  const deleted = await Article.findByIdAndDelete(id).lean();
  if (!deleted) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  revalidateTag("articles", "max");
  revalidateTag(`article:${deleted.slug}`, "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${deleted.slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");

  logger.info("Article deleted", { id, slug: deleted.slug });
  return NextResponse.json({ ok: true });
}

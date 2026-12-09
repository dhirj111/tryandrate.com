import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdminSession, verifyAdminCsrf } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SiteConfig } from "@/models/SiteConfig";
import { sanitizeArticleHtml } from "@/lib/sanitize";

const siteConfigSchema = z.object({
  heroTitle: z.string().trim().min(2).max(160).optional(),
  heroSubtitle: z.string().trim().min(2).max(400).optional(),
  aboutHeading: z.string().trim().min(2).max(120).optional(),
  aboutBody: z.string().trim().min(2).max(2000).optional(),
  homepageSeoTitle: z.string().trim().min(2).max(160).optional(),
  homepageMetaDescription: z.string().trim().min(2).max(320).optional(),
  featuredCategories: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/),
        description: z.string().trim().max(300).default(""),
      })
    )
    .optional(),
  staticPage: z
    .object({
      slug: z.enum([
        "about",
        "editorial-policy",
        "privacy-policy",
        "cookie-policy",
        "terms-and-conditions",
        "disclaimer",
      ]),
      title: z.string().trim().min(2).max(160),
      seoTitle: z.string().trim().max(160).default(""),
      metaDescription: z.string().trim().max(320).default(""),
      contentHtml: z.string().min(2),
    })
    .optional(),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  let doc = await SiteConfig.findOne({ key: "main" }).exec();
  if (!doc) doc = await SiteConfig.create({ key: "main" });

  const staticPages: Record<string, unknown> = {};
  if (doc.staticPages) {
    for (const [k, v] of doc.staticPages.entries()) {
      staticPages[k] = v;
    }
  }

  return NextResponse.json({
    config: {
      heroTitle: doc.heroTitle,
      heroSubtitle: doc.heroSubtitle,
      aboutHeading: doc.aboutHeading,
      aboutBody: doc.aboutBody,
      homepageSeoTitle: doc.homepageSeoTitle,
      homepageMetaDescription: doc.homepageMetaDescription,
      featuredCategories: doc.featuredCategories,
      staticPages,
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
  const parsed = siteConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid config" },
      { status: 400 }
    );
  }

  await connectDB();
  let doc = await SiteConfig.findOne({ key: "main" }).exec();
  if (!doc) doc = await SiteConfig.create({ key: "main" });

  const d = parsed.data;
  if (d.heroTitle !== undefined) doc.heroTitle = d.heroTitle;
  if (d.heroSubtitle !== undefined) doc.heroSubtitle = d.heroSubtitle;
  if (d.aboutHeading !== undefined) doc.aboutHeading = d.aboutHeading;
  if (d.aboutBody !== undefined) doc.aboutBody = d.aboutBody;
  if (d.homepageSeoTitle !== undefined) doc.homepageSeoTitle = d.homepageSeoTitle;
  if (d.homepageMetaDescription !== undefined) {
    doc.homepageMetaDescription = d.homepageMetaDescription;
  }
  if (d.featuredCategories !== undefined) {
    doc.featuredCategories = d.featuredCategories;
  }
  if (d.staticPage) {
    doc.staticPages.set(d.staticPage.slug, {
      title: d.staticPage.title,
      seoTitle: d.staticPage.seoTitle,
      metaDescription: d.staticPage.metaDescription,
      contentHtml: sanitizeArticleHtml(d.staticPage.contentHtml),
      updatedAt: new Date(),
    });
    revalidatePath(`/${d.staticPage.slug}`);
  }

  await doc.save();

  revalidateTag("site-config", "max");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true });
}

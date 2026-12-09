import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "./db";
import { Article, type IArticle } from "@/models/Article";
import { SiteConfig, type ISiteConfig } from "@/models/SiteConfig";
import { AuthorProfile, type IAuthorProfile } from "@/models/AuthorProfile";
import { Redirect } from "@/models/Redirect";

/**
 * Single shared MongoDB filter for public article visibility.
 * An article is public ONLY when:
 * - status === "published", OR
 * - status === "scheduled" AND publishAt <= now.
 */
export function publicArticleFilter(now = new Date()) {
  return {
    $or: [
      { status: "published" as const },
      { status: "scheduled" as const, publishAt: { $ne: null, $lte: now } },
    ],
  };
}

export interface PublicArticleSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryName: string;
  categorySlug: string;
  tags: string[];
  authorSlug: string;
  featuredImageId: string | null;
  featuredImageAlt: string;
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  featuredOrder: number | null;
  isFeaturedGuide: boolean;
}

function serializeSummary(doc: Pick<
  IArticle,
  | "_id"
  | "title"
  | "slug"
  | "excerpt"
  | "categoryName"
  | "categorySlug"
  | "tags"
  | "authorSlug"
  | "featuredImageId"
  | "featuredImageAlt"
  | "readingTimeMinutes"
  | "publishedAt"
  | "publishAt"
  | "createdAt"
  | "updatedAt"
  | "featuredOrder"
  | "isFeaturedGuide"
>): PublicArticleSummary {
  const effectiveDate = doc.publishedAt ?? doc.publishAt ?? doc.createdAt;
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt,
    categoryName: doc.categoryName,
    categorySlug: doc.categorySlug,
    tags: doc.tags ?? [],
    authorSlug: doc.authorSlug,
    featuredImageId: doc.featuredImageId ?? null,
    featuredImageAlt: doc.featuredImageAlt ?? "",
    readingTimeMinutes: doc.readingTimeMinutes ?? 1,
    publishedAt: effectiveDate.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
    featuredOrder: doc.featuredOrder ?? null,
    isFeaturedGuide: Boolean(doc.isFeaturedGuide),
  };
}

const DEFAULT_SITE_CONFIG = {
  heroTitle: "Try It. Compare It. Understand It.",
  heroSubtitle:
    "An independent blog sharing honest, hands-on reviews of new products, websites, games, and books—plus free consumer tools for checking food labels and comparing PC game prices.",
  aboutHeading: "About TryAndRate",
  aboutBody:
    "TryAndRate is an independent blog where we try new products, websites, games, and books and share straightforward, experience-based articles. Alongside our editorial posts, we offer free Food Ingredients Checker and PC Game Finder tools to help you compare faster.",
  homepageSeoTitle: "TryAndRate — Honest Reviews, Try-Outs & Consumer Guides",
  homepageMetaDescription:
    "Read hands-on reviews and guides on new products, websites, games, and books, plus use our free Food Ingredients Checker and PC Game Finder tools.",
  featuredArticleSlugs: [] as string[],
  featuredCategories: [
    {
      name: "Products & Gear",
      slug: "products",
      description:
        "Hands-on reviews, comparisons, and buying notes from trying everyday products.",
    },
    {
      name: "Websites, Games & Books",
      slug: "reviews",
      description:
        "First-hand impressions of new websites, PC games, apps, and books worth checking out.",
    },
    {
      name: "Food & Deal Guides",
      slug: "guides",
      description:
        "Practical guides to reading food labels, understanding E-numbers, and comparing PC game prices.",
    },
  ],
  staticPages: {} as Record<
    string,
    {
      title: string;
      seoTitle: string;
      metaDescription: string;
      contentHtml: string;
      updatedAt: string;
    }
  >,
};

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export async function getPublicArticles(options?: {
  page?: number;
  limit?: number;
  categorySlug?: string;
  authorSlug?: string;
  featuredOnly?: boolean;
}): Promise<{
  articles: PublicArticleSummary[];
  total: number;
  page: number;
  totalPages: number;
}> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 3600 });
  cacheTag("articles");

  const page = Math.max(1, options?.page ?? 1);
  if (isBuildPhase()) {
    return { articles: [], total: 0, page, totalPages: 1 };
  }

  try {
    await connectDB();
  } catch {
    return { articles: [], total: 0, page, totalPages: 1 };
  }
  const limit = Math.min(50, Math.max(1, options?.limit ?? 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    ...publicArticleFilter(new Date()),
  };
  if (options?.categorySlug) filter.categorySlug = options.categorySlug;
  if (options?.authorSlug) filter.authorSlug = options.authorSlug;
  if (options?.featuredOnly) filter.isFeaturedGuide = true;

  const [docs, total] = await Promise.all([
    Article.find(filter)
      .sort({ featuredOrder: 1, publishedAt: -1, publishAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec(),
    Article.countDocuments(filter),
  ]);

  return {
    articles: docs.map(serializeSummary),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getPublicArticleBySlug(slug: string): Promise<{
  article: (PublicArticleSummary & {
    contentHtml: string;
    seoTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    noindex: boolean;
    socialImageId: string | null;
  }) | null;
  redirectToSlug: string | null;
}> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 3600 });
  cacheTag("articles", `article:${slug}`);

  if (isBuildPhase()) {
    return { article: null, redirectToSlug: null };
  }

  try {
    await connectDB();
  } catch {
    return { article: null, redirectToSlug: null };
  }
  const normalizedSlug = slug.toLowerCase().trim();
  const doc = await Article.findOne({
    slug: normalizedSlug,
    ...publicArticleFilter(new Date()),
  }).exec();

  if (!doc) {
    const redirect = await Redirect.findOne({ fromSlug: normalizedSlug }).lean();
    return {
      article: null,
      redirectToSlug: redirect ? redirect.toSlug : null,
    };
  }

  return {
    article: {
      ...serializeSummary(doc),
      contentHtml: doc.contentHtml,
      seoTitle: doc.seoTitle || doc.title,
      metaDescription: doc.metaDescription || doc.excerpt,
      canonicalUrl: doc.canonicalUrl || "",
      noindex: Boolean(doc.noindex),
      socialImageId: doc.socialImageId ?? null,
    },
    redirectToSlug: null,
  };
}

export async function getRelatedArticles(
  currentSlug: string,
  categorySlug: string,
  limit = 3
): Promise<PublicArticleSummary[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 180, expire: 3600 });
  cacheTag("articles");

  if (isBuildPhase()) {
    return [];
  }

  try {
    await connectDB();
  } catch {
    return [];
  }
  const docs = await Article.find({
    slug: { $ne: currentSlug },
    categorySlug,
    ...publicArticleFilter(new Date()),
  })
    .sort({ publishedAt: -1, publishAt: -1 })
    .limit(limit)
    .exec();

  return docs.map(serializeSummary);
}

export async function getAllPublicArticleSlugs(): Promise<
  { slug: string; updatedAt: Date }[]
> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 3600 });
  cacheTag("articles");

  if (isBuildPhase()) {
    return [];
  }

  try {
    await connectDB();
  } catch {
    return [];
  }
  const docs = await Article.find(publicArticleFilter(new Date()))
    .select("slug updatedAt")
    .sort({ publishedAt: -1 })
    .lean();

  return docs.map((d) => ({
    slug: d.slug,
    updatedAt: d.updatedAt ?? new Date(),
  }));
}

export async function getSiteConfigData(): Promise<{
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutBody: string;
  homepageSeoTitle: string;
  homepageMetaDescription: string;
  featuredArticleSlugs: string[];
  featuredCategories: { name: string; slug: string; description: string }[];
  staticPages: Record<
    string,
    { title: string; seoTitle: string; metaDescription: string; contentHtml: string; updatedAt: string }
  >;
}> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("site-config");

  if (isBuildPhase()) {
    return DEFAULT_SITE_CONFIG;
  }

  try {
    await connectDB();
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
  let config: ISiteConfig | null = await SiteConfig.findOne({ key: "main" }).exec();
  if (!config) {
    config = await SiteConfig.create({ key: "main" });
  }

  const staticPages: Record<
    string,
    { title: string; seoTitle: string; metaDescription: string; contentHtml: string; updatedAt: string }
  > = {};
  if (config.staticPages) {
    for (const [k, v] of config.staticPages.entries()) {
      staticPages[k] = {
        title: v.title,
        seoTitle: v.seoTitle,
        metaDescription: v.metaDescription,
        contentHtml: v.contentHtml,
        updatedAt: v.updatedAt ? v.updatedAt.toISOString() : new Date().toISOString(),
      };
    }
  }

  return {
    heroTitle: config.heroTitle,
    heroSubtitle: config.heroSubtitle,
    aboutHeading: config.aboutHeading,
    aboutBody: config.aboutBody,
    homepageSeoTitle: config.homepageSeoTitle,
    homepageMetaDescription: config.homepageMetaDescription,
    featuredArticleSlugs: config.featuredArticleSlugs ?? [],
    featuredCategories: (config.featuredCategories ?? []).map((c) => ({
      name: c.name,
      slug: c.slug,
      description: c.description,
    })),
    staticPages,
  };
}

export async function getAuthorProfileData(slug = "editorial"): Promise<{
  slug: string;
  name: string;
  role: string;
  bio: string;
  photoMediaId: string | null;
  links: { label: string; url: string }[];
} | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("author-profile");

  if (isBuildPhase()) {
    return null;
  }

  try {
    await connectDB();
  } catch {
    return null;
  }
  const doc: IAuthorProfile | null = await AuthorProfile.findOne({
    slug: slug.toLowerCase(),
  }).exec();
  if (!doc) return null;
  return {
    slug: doc.slug,
    name: doc.name,
    role: doc.role,
    bio: doc.bio,
    photoMediaId: doc.photoMediaId ?? null,
    links: (doc.links ?? []).map((l) => ({ label: l.label, url: l.url })),
  };
}

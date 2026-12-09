import type { MetadataRoute } from "next";
import { getAllPublicArticleSlugs, getSiteConfigData } from "@/lib/articles";
import { getEnv } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/food-ingredients-checker`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/pc-game-finder`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/pc-game-finder/top-deals`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${siteUrl}/blog`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/editorial-policy`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy-policy`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/cookie-policy`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/terms-and-conditions`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/disclaimer`, changeFrequency: "monthly", priority: 0.3 },
  ];

  let articleRoutes: MetadataRoute.Sitemap = [];
  let categoryRoutes: MetadataRoute.Sitemap = [];

  try {
    const [slugs, config] = await Promise.all([
      getAllPublicArticleSlugs(),
      getSiteConfigData(),
    ]);

    articleRoutes = slugs.map((item) => ({
      url: `${siteUrl}/blog/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    categoryRoutes = config.featuredCategories.map((cat) => ({
      url: `${siteUrl}/category/${cat.slug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch {
    // Allow build without live MongoDB
  }

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}

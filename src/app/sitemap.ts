import type { MetadataRoute } from "next";
import {
  getAllPublicArticleSlugs,
  getAuthorProfileData,
  getNonEmptyCategorySlugs,
  getSiteConfigData,
} from "@/lib/articles";
import { getSiteUrl } from "@/lib/site-url";
import { TOP_DEALS_INDEXABLE } from "@/config/site-flags";

export const revalidate = 120;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/food-ingredients-checker`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/pc-game-finder`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/touchpad-pilot`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/touchpad-pilot/refund-policy`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/touchpad-pilot/privacy-policy`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/touchpad-pilot/terms`, changeFrequency: "monthly", priority: 0.4 },
    ...(TOP_DEALS_INDEXABLE
      ? [{ url: `${siteUrl}/pc-game-finder/top-deals`, changeFrequency: "hourly" as const, priority: 0.8 }]
      : []),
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
  let authorRoutes: MetadataRoute.Sitemap = [];

  try {
    const [slugs, config, nonEmptyCats, author] = await Promise.all([
      getAllPublicArticleSlugs(),
      getSiteConfigData(),
      getNonEmptyCategorySlugs(),
      getAuthorProfileData("editorial"),
    ]);

    articleRoutes = slugs.map((item) => ({
      url: `${siteUrl}/blog/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    categoryRoutes = config.featuredCategories
      .filter((cat) => nonEmptyCats.has(cat.slug.toLowerCase()))
      .map((cat) => ({
        url: `${siteUrl}/category/${cat.slug}`,
        changeFrequency: "weekly",
        priority: 0.6,
      }));

    if (author && author.name.trim().length > 0) {
      authorRoutes = [
        {
          url: `${siteUrl}/author/${author.slug}`,
          changeFrequency: "monthly",
          priority: 0.4,
        },
      ];
    }
  } catch {
    // Allow build without live MongoDB
  }

  return [...staticRoutes, ...categoryRoutes, ...authorRoutes, ...articleRoutes];
}

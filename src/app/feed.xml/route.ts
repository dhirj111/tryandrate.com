import { NextResponse } from "next/server";
import { getPublicArticles } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 120;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const siteUrl = getSiteUrl();
  let articles: Awaited<ReturnType<typeof getPublicArticles>>["articles"] = [];
  try {
    const res = await getPublicArticles({ page: 1, limit: 50 });
    articles = res.articles;
  } catch {
    articles = [];
  }

  const itemsXml = articles
    .map(
      (a) => `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(`${siteUrl}/blog/${a.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${siteUrl}/blog/${a.slug}`)}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(a.excerpt || a.title)}</description>
      <category>${escapeXml(a.categoryName)}</category>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TryAndRate Editorial Blog</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Try It. Compare It. Understand It. Independent consumer guides and tool explainers.</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}

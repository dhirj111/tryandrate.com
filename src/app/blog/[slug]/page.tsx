import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getAuthorProfileData,
  getPublicArticleBySlug,
  getRelatedArticles,
} from "@/lib/articles";
import { extractTocAndAddIds, sanitizeArticleHtml } from "@/lib/sanitize";
import { ArticleCard } from "@/components/ArticleCard";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getPublicArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found", robots: { index: false, follow: false } };
  }

  const siteUrl = getSiteUrl();
  const canonical = article.canonicalUrl || `${siteUrl}/blog/${article.slug}`;
  const ogImageId = article.socialImageId || article.featuredImageId;

  return {
    title: article.seoTitle || article.title,
    description: article.metaDescription || article.excerpt,
    alternates: { canonical },
    ...(article.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "article",
      title: article.seoTitle || article.title,
      description: article.metaDescription || article.excerpt,
      url: canonical,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(ogImageId
        ? { images: [{ url: `${siteUrl}/media/${ogImageId}/large.webp` }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: article.seoTitle || article.title,
      description: article.metaDescription || article.excerpt,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { article, redirectToSlug } = await getPublicArticleBySlug(slug);

  if (redirectToSlug) {
    permanentRedirect(`/blog/${redirectToSlug}`);
  }

  if (!article) {
    notFound();
  }

  const [author, related] = await Promise.all([
    getAuthorProfileData(article.authorSlug),
    getRelatedArticles(article.slug, article.categorySlug, 3),
  ]);

  const sanitized = sanitizeArticleHtml(article.contentHtml);
  const { html: renderedHtml, toc } = extractTocAndAddIds(sanitized);

  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/blog/${article.slug}`;
  const authorConfigured = Boolean(author?.name?.trim());
  const authorName = authorConfigured ? author!.name : "TryAndRate Editorial";

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
              {
                "@type": "ListItem",
                position: 3,
                name: article.categoryName,
                item: `${siteUrl}/category/${article.categorySlug}`,
              },
              { "@type": "ListItem", position: 4, name: article.title, item: articleUrl },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.metaDescription || article.excerpt,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            mainEntityOfPage: articleUrl,
            author: {
              "@type": "Person",
              name: authorName,
              url: `${siteUrl}/author/${article.authorSlug}`,
            },
            publisher: {
              "@type": "Organization",
              name: "TryAndRate",
              url: siteUrl,
            },
            ...(article.featuredImageId
              ? { image: `${siteUrl}/media/${article.featuredImageId}/large.webp` }
              : {}),
          },
        ]}
      />

      <div className="band-white">
        <div className="container">
          <div className="prose-container">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/blog">Blog</Link>
              <span aria-hidden="true">/</span>
              <Link href={`/category/${article.categorySlug}`}>{article.categoryName}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{article.title}</span>
            </nav>

            <article className="card card-accent-top" style={{ padding: "2rem" }}>
            <header style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                <Link href={`/category/${article.categorySlug}`} className="badge badge-accent" style={{ textDecoration: "none" }}>
                  {article.categoryName}
                </Link>
                <span className="muted small">
                  {article.readingTimeMinutes} min read
                </span>
              </div>

              <h1>{article.title}</h1>

              {article.excerpt && (
                <p className="muted" style={{ fontSize: "1.1rem" }}>
                  {article.excerpt}
                </p>
              )}

              <div className="small muted" style={{ display: "flex", gap: "1rem", flexWrap: "wrap", borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem" }}>
                <span>
                  By{" "}
                  {authorConfigured ? (
                    <Link href={`/author/${article.authorSlug}`}>{authorName}</Link>
                  ) : (
                    <span>{authorName}</span>
                  )}
                </span>
                <span>
                  Published{" "}
                  <time dateTime={article.publishedAt}>
                    {new Date(article.publishedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </span>
                <span>
                  Updated{" "}
                  <time dateTime={article.updatedAt}>
                    {new Date(article.updatedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </span>
              </div>
            </header>

            {article.featuredImageId && (
              <figure style={{ margin: "0 0 1.5rem 0" }}>
                <img
                  src={`/media/${article.featuredImageId}/large.webp`}
                  srcSet={`/media/${article.featuredImageId}/medium.webp 800w, /media/${article.featuredImageId}/large.webp 1400w`}
                  sizes="(max-width: 768px) 100vw, 740px"
                  alt={article.featuredImageAlt || article.title}
                  width={1400}
                  height={788}
                  fetchPriority="high"
                  style={{ width: "100%", height: "auto", borderRadius: "var(--radius-sm)" }}
                />
              </figure>
            )}

            {toc.length > 0 && (
              <nav
                aria-label="Table of contents"
                style={{
                  background: "var(--color-surface-subtle)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  padding: "1rem 1.25rem",
                  marginBottom: "1.5rem",
                }}
              >
                <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>
                  In this guide
                </p>
                <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
                  {toc.map((item) => (
                    <li
                      key={item.id}
                      style={{
                        marginLeft: item.level === 3 ? "1rem" : item.level === 4 ? "2rem" : 0,
                        marginBottom: "0.25rem",
                      }}
                    >
                      <a href={`#${item.id}`}>{item.text}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <AdSlot />

            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />

            <footer
              style={{
                borderTop: "1px solid var(--color-border)",
                marginTop: "2rem",
                paddingTop: "1.25rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div className="small muted">
                Share:{" "}
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(article.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  X / Twitter
                </a>{" "}
                &middot;{" "}
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </div>
              <Link href="/editorial-policy" className="small">
                Our Editorial Policy
              </Link>
            </footer>
          </article>

          {related.length > 0 && (
            <section style={{ marginTop: "2.5rem" }} aria-labelledby="related-heading">
              <h2 id="related-heading">Related Guides</h2>
              <div className="grid-3">
                {related.map((rel) => (
                  <ArticleCard key={rel.id} article={rel} />
                ))}
              </div>
            </section>
          )}
          </div>
        </div>
      </div>
    </>
  );
}

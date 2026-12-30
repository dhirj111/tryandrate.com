import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicArticles } from "@/lib/articles";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 120;

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    title: "Editorial Blog & Product Reviews",
    description:
      "Honest, human-written articles from trying new products, websites, PC games, books, and everyday consumer tools.",
    alternates: { canonical: `${siteUrl}/blog` },
  };
}

async function BlogList({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ page?: string }>;
}) {
  const sp = await searchParamsPromise;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { articles, total, totalPages } = await getPublicArticles({
    page,
    limit: 12,
  });

  if (articles.length === 0) {
    return (
      <div className="card">
        <h2>No articles published yet</h2>
        <p className="muted">
          Our editorial team writes and publishes all guides directly. Check
          back soon, or explore our live{" "}
          <Link href="/food-ingredients-checker">Food Ingredients Checker</Link>{" "}
          and <Link href="/pc-game-finder">PC Game Finder</Link>.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid-3">
        {articles.map((article, idx) => (
          <ArticleCard key={article.id} article={article} priority={idx === 0} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Blog pagination"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "2rem",
          }}
        >
          <span className="muted small">
            Page {page} of {totalPages} ({total} articles)
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {page > 1 && (
              <Link
                href={page === 2 ? "/blog" : `/blog?page=${page - 1}`}
                className="btn btn-secondary"
              >
                &larr; Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={`/blog?page=${page + 1}`} className="btn btn-secondary">
                Next &rarr;
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}

export default function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const siteUrl = getSiteUrl();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
          ],
        }}
      />
      <section className="page-header-band">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Blog</span>
          </nav>

          <div style={{ maxWidth: "740px" }}>
            <span className="pill-mono" style={{ marginBottom: "0.75rem" }}>
              Human-Written Editorial Archive
            </span>
            <h1 style={{ marginBottom: "0.5rem" }}>TryAndRate Editorial Blog</h1>
            <p className="muted" style={{ fontSize: "1.05rem", marginBottom: 0 }}>
              Honest, human-written articles from trying new products, websites,
              games, books, and everyday tools.
            </p>
          </div>
        </div>
      </section>

      <section className="band-white">
        <div className="container">
          <Suspense
            fallback={
              <div className="card">
                <p className="muted" style={{ margin: 0 }}>
                  Loading articles...
                </p>
              </div>
            }
          >
            <BlogList searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

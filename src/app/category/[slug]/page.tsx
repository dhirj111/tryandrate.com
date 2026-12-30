import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicArticles, getSiteConfigData } from "@/lib/articles";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [config, { total }] = await Promise.all([
    getSiteConfigData(),
    getPublicArticles({ page: 1, limit: 1, categorySlug: slug }),
  ]);
  const cat = config.featuredCategories.find((c) => c.slug === slug);
  const name = cat?.name ?? slug.replace(/-/g, " ");
  const siteUrl = getSiteUrl();
  return {
    title: `${name} Articles`,
    description:
      cat?.description ||
      `Read hands-on reviews, guides, and consumer comparisons filed under ${name} on TryAndRate.`,
    alternates: { canonical: `${siteUrl}/category/${slug}` },
    ...(total === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

async function CategoryArticles({
  slug,
  searchParamsPromise,
}: {
  slug: string;
  searchParamsPromise: Promise<{ page?: string }>;
}) {
  const sp = await searchParamsPromise;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { articles, totalPages } = await getPublicArticles({
    page,
    limit: 12,
    categorySlug: slug,
  });

  if (articles.length === 0) {
    return (
      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          No published articles in this category yet.{" "}
          <Link href="/blog">Browse all articles</Link>.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid-3">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>
      {totalPages > 1 && (
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.5rem" }}>
          {page > 1 && (
            <Link href={`/category/${slug}?page=${page - 1}`} className="btn btn-secondary">
              &larr; Previous
            </Link>
          )}
          {page < totalPages && (
            <Link href={`/category/${slug}?page=${page + 1}`} className="btn btn-secondary">
              Next &rarr;
            </Link>
          )}
        </div>
      )}
    </>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const config = await getSiteConfigData();
  const cat = config.featuredCategories.find((c) => c.slug === slug);
  const name = cat?.name ?? slug.replace(/-/g, " ");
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
            {
              "@type": "ListItem",
              position: 3,
              name,
              item: `${siteUrl}/category/${slug}`,
            },
          ],
        }}
      />
      <section className="page-header-band">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>

          <div style={{ maxWidth: "740px" }}>
            <span className="pill-mono" style={{ marginBottom: "0.75rem" }}>
              Category Archive
            </span>
            <h1 style={{ marginBottom: "0.5rem" }}>{name}</h1>
            {cat?.description && (
              <p className="muted" style={{ fontSize: "1.05rem", marginBottom: 0 }}>
                {cat.description}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="band-white">
        <div className="container">
          <Suspense fallback={<div className="card">Loading category...</div>}>
            <CategoryArticles slug={slug} searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

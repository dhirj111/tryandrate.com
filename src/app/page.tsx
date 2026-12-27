import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  getNonEmptyCategorySlugs,
  getPublicArticles,
  getSiteConfigData,
  type PublicArticleSummary,
} from "@/lib/articles";
import { getEnv } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";
import { HomeQuickTools } from "@/components/HomeQuickTools";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const siteUrl = getSiteUrl();
  return {
    title: {
      absolute: config.homepageSeoTitle,
    },
    description: config.homepageMetaDescription,
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      title: config.homepageSeoTitle,
      description: config.homepageMetaDescription,
      url: siteUrl,
      type: "website",
    },
  };
}

async function LatestArticlesSection({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ page?: string }>;
}) {
  const sp = await searchParamsPromise;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { articles, total, totalPages } = await getPublicArticles({
    page,
    limit: 9,
  });

  if (articles.length === 0) {
    return (
      <div className="card">
        <h3>No editorial articles published yet</h3>
        <p className="muted" style={{ marginBottom: "0.75rem" }}>
          TryAndRate publishes original, human-written consumer guides on food
          ingredient labels and PC game buying. New guides are added directly by
          our editorial team.
        </p>
        <p className="small muted" style={{ margin: 0 }}>
          In the meantime, both our{" "}
          <Link href="/food-ingredients-checker">Food Ingredients Checker</Link>{" "}
          and <Link href="/pc-game-finder">PC Game Finder</Link> are live and
          ready to use.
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
          aria-label="Articles pagination"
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
              <Link href={page === 2 ? "/" : `/?page=${page - 1}`} className="btn btn-secondary">
                &larr; Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={`/?page=${page + 1}`} className="btn btn-secondary">
                Next &rarr;
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const [config, featuredData, nonEmptyCatSlugs] = await Promise.all([
    getSiteConfigData(),
    getPublicArticles({ page: 1, limit: 3, featuredOnly: true }),
    getNonEmptyCategorySlugs(),
  ]);

  const env = getEnv();
  const siteUrl = getSiteUrl();
  const visibleCategories = config.featuredCategories.filter((c) =>
    nonEmptyCatSlugs.has(c.slug.toLowerCase())
  );

  const featuredGuides: PublicArticleSummary[] = featuredData.articles;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "TryAndRate",
            url: siteUrl,
            ...(env.CONTACT_EMAIL ? { email: env.CONTACT_EMAIL } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "TryAndRate",
            url: siteUrl,
            description: config.homepageMetaDescription,
          },
        ]}
      />

      <div className="container">
        <section className="section" style={{ paddingBottom: "1rem" }}>
          <div style={{ maxWidth: "65ch" }}>
            <h1 style={{ marginBottom: "0.75rem" }}>{config.heroTitle}</h1>
            <p className="muted" style={{ fontSize: "1.1rem", marginBottom: 0 }}>
              {config.heroSubtitle}
            </p>
          </div>
        </section>

        <HomeQuickTools />

        <section className="section-tight" aria-label="Featured Software Product">
          <div
            className="card"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.25rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", minWidth: 0, flex: "1 1 300px" }}>
              <img
                src="/touchpadpilot/media/logo.png"
                alt="Touchpad Pilot app logo"
                width={52}
                height={52}
                style={{
                  borderRadius: "12px",
                  flexShrink: 0,
                  border: "1px solid var(--color-border)",
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div className="badge" style={{ marginBottom: "0.35rem" }}>
                  Windows 10 &amp; 11 App · v0.1.0
                </div>
                <h2 style={{ margin: "0 0 0.25rem", fontSize: "1.25rem" }}>
                  Touchpad Pilot
                </h2>
                <p className="muted small" style={{ margin: 0, maxWidth: "60ch" }}>
                  Control screen brightness, speaker volume, media seek, mic mute,
                  and per-app shortcuts right from your laptop touchpad. 14-day free
                  trial.
                </p>
              </div>
            </div>
            <Link
              href="/touchpadpilot"
              className="btn btn-primary"
              style={{ whiteSpace: "nowrap" }}
            >
              Explore Touchpad Pilot &rarr;
            </Link>
          </div>
        </section>

        <section className="section-tight" aria-labelledby="latest-articles-heading">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: "1.25rem",
              flexWrap: "wrap",
              gap: "0.5rem",
            }}
          >
            <h2 id="latest-articles-heading" style={{ margin: 0 }}>
              Latest Articles
            </h2>
            <Link href="/blog" className="small" style={{ fontWeight: 600 }}>
              View all articles &rarr;
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="card">
                <p className="muted" style={{ margin: 0 }}>
                  Loading latest articles...
                </p>
              </div>
            }
          >
            <LatestArticlesSection searchParamsPromise={searchParams} />
          </Suspense>
        </section>

        {featuredGuides.length > 0 && (
          <section className="section-tight" aria-labelledby="featured-guides-heading">
            <h2 id="featured-guides-heading" style={{ marginBottom: "1.25rem" }}>
              Featured Guides
            </h2>
            <div className="grid-3">
              {featuredGuides.map((guide) => (
                <ArticleCard key={guide.id} article={guide} />
              ))}
            </div>
          </section>
        )}

        {visibleCategories.length > 0 && (
          <section className="section-tight" aria-labelledby="categories-heading">
            <h2 id="categories-heading" style={{ marginBottom: "1.25rem" }}>
              Browse by Category
            </h2>
            <div className="grid-3">
              {visibleCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="card"
                  style={{
                    textDecoration: "none",
                    color: "inherit",
                    display: "block",
                  }}
                >
                  <h3 style={{ color: "var(--color-accent)", marginBottom: "0.4rem" }}>
                    {cat.name}
                  </h3>
                  <p className="muted small" style={{ margin: 0 }}>
                    {cat.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="section-tight" aria-labelledby="about-heading">
          <div className="card">
            <h2 id="about-heading">{config.aboutHeading}</h2>
            <p className="muted" style={{ maxWidth: "740px" }}>
              {config.aboutBody}
            </p>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <Link href="/about" className="btn btn-secondary">
                About our mission
              </Link>
              <Link href="/editorial-policy" className="btn btn-secondary">
                Read our Editorial Policy
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

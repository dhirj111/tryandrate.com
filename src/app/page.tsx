import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  Database,
  FileText,
  Gamepad2,
  ScanBarcode,
  ShieldCheck,
} from "lucide-react";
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
        <p className="muted" style={{ marginBottom: "0.75rem", maxWidth: "64ch" }}>
          TryAndRate publishes original, human-written consumer guides on food
          ingredient labels, PC game buying, apps, and everyday gear. New articles
          are added directly by our editorial team.
        </p>
        <p className="small muted" style={{ margin: 0 }}>
          Meanwhile, both our{" "}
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
          <span className="muted small tabular">
            Page {page} of {totalPages} ({total} articles)
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {page > 1 && (
              <Link
                href={page === 2 ? "/" : `/?page=${page - 1}`}
                className="btn btn-secondary"
              >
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

      {/* Band 1: Split 5/7 Hero matching Stitch / Touchpad Pilot rhythm */}
      <section className="band-hero">
        <div className="container-wide">
          <div className="hero-split-grid">
            <div>
              <span className="pill-mono">
                Try It. Compare It. Understand It. &bull; Free Consumer Tools
              </span>

              <h1 style={{ marginTop: "1rem" }}>{config.heroTitle}</h1>

              <p className="muted" style={{ fontSize: "1.08rem", maxWidth: "56ch" }}>
                {config.heroSubtitle}
              </p>

              <div
                style={{
                  marginTop: "1.5rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                }}
              >
                <Link href="/food-ingredients-checker" className="btn btn-primary btn-lg">
                  <ScanBarcode size={17} aria-hidden="true" />
                  <span>Try Food Checker</span>
                </Link>
                <Link href="/pc-game-finder" className="btn btn-secondary btn-lg">
                  <Gamepad2 size={17} aria-hidden="true" />
                  <span>Compare PC Games</span>
                </Link>
              </div>

              <p
                className="small muted"
                style={{
                  marginTop: "0.85rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.78rem",
                }}
              >
                Zero sign-up required &bull; USD store comparisons &bull; ODbL food data
              </p>

              <ul className="trust-row">
                <li>
                  <Check size={16} color="var(--color-success)" aria-hidden="true" />
                  <span>Human-written consumer guides</span>
                </li>
                <li>
                  <Check size={16} color="var(--color-success)" aria-hidden="true" />
                  <span>Barcode &amp; camera food lookups</span>
                </li>
                <li>
                  <Check size={16} color="var(--color-success)" aria-hidden="true" />
                  <span>Live USD historical game lows</span>
                </li>
                <li>
                  <Check size={16} color="var(--color-success)" aria-hidden="true" />
                  <span>Consent-first analytics &amp; privacy</span>
                </li>
              </ul>
            </div>

            <div>
              <HomeQuickTools />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: 4-Item Credibility Value Strip */}
      <section className="value-strip-band" aria-label="Publication Standards">
        <div className="container">
          <div className="value-strip-grid">
            <div className="value-strip-item">
              <span className="value-strip-icon" aria-hidden="true">
                <FileText size={20} />
              </span>
              <div>
                <strong>Human-Written Editorial</strong>
                <span>Hands-on product, app, game, and book impressions</span>
              </div>
            </div>
            <div className="value-strip-item">
              <span className="value-strip-icon" aria-hidden="true">
                <Database size={20} />
              </span>
              <div>
                <strong>Open Food Facts (ODbL)</strong>
                <span>Ingredients, allergens, E-numbers, Nutri-Score &amp; NOVA</span>
              </div>
            </div>
            <div className="value-strip-item">
              <span className="value-strip-icon" aria-hidden="true">
                <Gamepad2 size={20} />
              </span>
              <div>
                <strong>Verified USD Deal Data</strong>
                <span>Deal Ratings &amp; store comparisons via CheapShark</span>
              </div>
            </div>
            <div className="value-strip-item">
              <span className="value-strip-icon" aria-hidden="true">
                <ShieldCheck size={20} />
              </span>
              <div>
                <strong>Privacy-First Utility Design</strong>
                <span>Hashed IP limits, local scanner &amp; GDPR controls</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Featured Product Showcase */}
      <section className="band-white" aria-label="Featured Software Product">
        <div className="container">
          <div className="section-header-left" style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ marginBottom: "0.4rem" }}>TryAndRate Desktop Software</h2>
            <p className="muted" style={{ margin: 0 }}>
              Alongside our web utilities and reviews, we build lightweight desktop tools for everyday productivity.
            </p>
          </div>

          <div
            className="card card-accent-top"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.5rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1.15rem",
                minWidth: 0,
                flex: "1 1 320px",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/touchpadpilot/media/logo.png"
                alt="Touchpad Pilot app logo"
                width={56}
                height={56}
                style={{
                  borderRadius: "10px",
                  flexShrink: 0,
                  border: "1px solid var(--color-border)",
                }}
              />
              <div style={{ minWidth: 0 }}>
                <span className="badge badge-accent" style={{ marginBottom: "0.45rem" }}>
                  Windows 10 &amp; 11 Utility &middot; v0.1.0
                </span>
                <h3 style={{ margin: "0 0 0.3rem", fontSize: "1.25rem" }}>
                  Touchpad Pilot
                </h3>
                <p className="muted small" style={{ margin: 0, maxWidth: "62ch" }}>
                  Control screen brightness, speaker volume, video seek, mic
                  mute, and per-app shortcuts directly from your Windows laptop
                  touchpad edges—with zero center-cursor interference and a 14-day
                  free trial.
                </p>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
              <Link href="/touchpadpilot#downloads" className="btn btn-secondary">
                Download Trial
              </Link>
              <Link href="/touchpadpilot" className="btn btn-primary">
                Explore Touchpad Pilot &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Latest Articles (Surface Alt Band) */}
      <section className="band-alt" aria-labelledby="latest-articles-heading">
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: "1.75rem",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div>
              <h2 id="latest-articles-heading" style={{ marginBottom: "0.25rem" }}>
                Latest Articles
              </h2>
              <p className="muted small" style={{ margin: 0 }}>
                Hands-on guides, product tests, and plain-language explanations.
              </p>
            </div>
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
        </div>
      </section>

      {/* Band 5: Featured Guides + Categories + Mission */}
      <section className="band-white" aria-labelledby="about-heading">
        <div className="container" style={{ display: "grid", gap: "3rem" }}>
          {featuredGuides.length > 0 && (
            <div>
              <h2 id="featured-guides-heading" style={{ marginBottom: "1.25rem" }}>
                Featured Guides
              </h2>
              <div className="grid-3">
                {featuredGuides.map((guide) => (
                  <ArticleCard key={guide.id} article={guide} />
                ))}
              </div>
            </div>
          )}

          {visibleCategories.length > 0 && (
            <div>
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
            </div>
          )}

          {/* Editorial Mission + Final CTA Banner */}
          <div className="card" style={{ padding: "2rem" }}>
            <h2 id="about-heading" style={{ marginBottom: "0.6rem" }}>
              {config.aboutHeading}
            </h2>
            <p className="muted" style={{ maxWidth: "68ch", marginBottom: "1.25rem" }}>
              {config.aboutBody}
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href="/about" className="btn btn-secondary">
                About our mission
              </Link>
              <Link href="/editorial-policy" className="btn btn-secondary">
                Read our Editorial Policy
              </Link>
            </div>
          </div>

          <div className="cta-banner-box">
            <h2>Have a question or spotted something we should test?</h2>
            <p>
              Explore our editorial archive, check food labels or USD game deals
              in seconds, or message the TryAndRate team directly.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.75rem" }}>
              <Link href="/blog" className="btn btn-primary btn-lg">
                Browse Editorial Blog
              </Link>
              <Link href="/contact" className="btn btn-secondary btn-lg">
                Contact TryAndRate
              </Link>
            </div>
            <p className="cta-banner-mono">
              Transparent sourcing &bull; Clear privacy &amp; consent controls &bull; Not medical or financial advice
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

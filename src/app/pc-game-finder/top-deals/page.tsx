import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GameFinderClient } from "@/components/GameFinderClient";
import { JsonLd } from "@/components/JsonLd";
import { TOP_DEALS_INDEXABLE } from "@/config/site-flags";
import { getSiteUrl } from "@/lib/site-url";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    title: "Top PC Game Deals (USD)",
    description:
      "Browse live PC game discounts in USD ranked by Deal Rating, discount percentage, or price across authorized digital storefronts.",
    alternates: { canonical: `${siteUrl}/pc-game-finder/top-deals` },
    ...(!TOP_DEALS_INDEXABLE ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function TopDealsPage() {
  const siteUrl = getSiteUrl();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: "PC Game Finder",
              item: `${siteUrl}/pc-game-finder`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Top Deals",
              item: `${siteUrl}/pc-game-finder/top-deals`,
            },
          ],
        }}
      />
      <section className="page-header-band">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/pc-game-finder">PC Game Finder</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Top Deals</span>
          </nav>

          <div style={{ maxWidth: "740px" }}>
            <span className="pill-mono" style={{ marginBottom: "0.75rem" }}>
              Live CheapShark Rankings &bull; USD Only
            </span>
            <h1 style={{ marginBottom: "0.5rem" }}>Top PC Game Deals Now (USD)</h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              This feed lists active PC game promotions across authorized digital
              storefronts, ranked by CheapShark&rsquo;s Deal Rating by default.
              Deal Rating weighs discount percentage, current USD sale price,
              historical lowest price, and review scores so standout discounts
              appear near the top.
            </p>
            <p className="muted" style={{ marginBottom: 0 }}>
              Results are refreshed from CheapShark and cached for roughly 10
              minutes to keep browsing responsive. Use the filter bar below to
              narrow deals by a single storefront, set a maximum USD budget,
              require a minimum discount percentage (25%, 50%, or 75%+), or
              re-sort by lowest price, Metacritic score, Steam reviews, or
              recently updated offers. Click &ldquo;All stores&rdquo; on any card
              to compare that game across every tracked storefront before buying.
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
                  Loading top deals...
                </p>
              </div>
            }
          >
            <GameFinderClient initialDealsOnly />
          </Suspense>
        </div>
      </section>
    </>
  );
}

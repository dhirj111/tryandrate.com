import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GameFinderClient } from "@/components/GameFinderClient";
import { JsonLd } from "@/components/JsonLd";
import { getEnv } from "@/lib/env";

export function generateMetadata(): Metadata {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
  return {
    title: "Top PC Game Deals Now (USD)",
    description:
      "Curated live PC game discounts in USD ranked by Deal Rating across authorized digital storefronts.",
    alternates: { canonical: `${siteUrl}/pc-game-finder/top-deals` },
  };
}

export default function TopDealsPage() {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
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
      <div className="container section">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/pc-game-finder">PC Game Finder</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Top Deals</span>
        </nav>

        <header style={{ maxWidth: "740px", marginBottom: "1.5rem" }}>
          <h1>Top PC Game Deals Now (USD)</h1>
          <p className="muted">
            Live PC game discounts ranked by CheapShark Deal Rating. Filter by
            maximum USD price, storefront, or minimum discount percentage.
          </p>
        </header>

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
    </>
  );
}

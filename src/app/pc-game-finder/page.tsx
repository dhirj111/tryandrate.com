import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GameFinderClient } from "@/components/GameFinderClient";
import { JsonLd } from "@/components/JsonLd";
import { getEnv } from "@/lib/env";

const FAQS = [
  {
    q: "What currency are PC game prices shown in?",
    a: "All prices on TryAndRate's PC Game Finder are displayed in US Dollars (USD) exactly as reported by CheapShark. We never convert or estimate local currencies.",
  },
  {
    q: "How does CheapShark's Deal Rating work?",
    a: "Deal Rating is a 0–10 score calculated by CheapShark based on discount percentage, current price, historical lowest price, and review metrics.",
  },
  {
    q: "Are the stores listed official PC game storefronts?",
    a: "CheapShark indexes authorized digital PC storefronts such as Steam, GOG, Humble Store, Green Man Gaming, Fanatical, Epic Games Store, and others.",
  },
  {
    q: "Does TryAndRate earn a commission from deal links?",
    a: "Outbound store links route through CheapShark's redirect URL and may earn a commission for CheapShark or its partners at no extra cost to you.",
  },
];

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasQuery = Object.keys(sp).length > 0;
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
  return {
    title: "PC Game Finder — Compare PC Game Prices & Historical Lows (USD)",
    description:
      "Search PC games to compare live store prices in USD, discount percentages, Deal Ratings, and historical lowest prices across digital storefronts.",
    alternates: { canonical: `${siteUrl}/pc-game-finder` },
    ...(hasQuery ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function PcGameFinderPage() {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;

  return (
    <>
      <JsonLd
        data={[
          {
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
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "TryAndRate PC Game Finder",
            url: `${siteUrl}/pc-game-finder`,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            description:
              "Compare live PC game prices in USD, discount percentages, Deal Ratings, and historical lowest prices across digital storefronts.",
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />

      <div className="container section">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">PC Game Finder</span>
        </nav>

        <header style={{ maxWidth: "740px", marginBottom: "1.5rem" }}>
          <h1>PC Game Finder</h1>
          <p className="muted" style={{ fontSize: "1.05rem" }}>
            Search any PC game to compare live USD prices across authorized
            digital storefronts, check historical lowest prices, and filter
            current deals by price, store, and discount percentage.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="card">
              <p className="muted" style={{ margin: 0 }}>
                Loading PC Game Finder...
              </p>
            </div>
          }
        >
          <GameFinderClient />
        </Suspense>

        <div className="prose-container prose" style={{ marginTop: "2.5rem" }}>
          <h2>How to Evaluate a PC Game Deal</h2>
          <p>
            A large discount percentage alone does not always mean a historic
            bargain. Before buying, compare the current sale price against the
            game&rsquo;s <strong>historical lowest price</strong> and check
            which DRM or launcher key (Steam, Epic, GOG, or publisher client) a
            storefront provides.
          </p>

          <h2>Related PC Game Buying Guides</h2>
          <ul>
            <li>
              <Link href="/blog/how-to-find-cheap-pc-games">
                How to Find Cheap PC Games
              </Link>
            </li>
            <li>
              <Link href="/blog/best-ways-to-compare-pc-game-prices">
                Best Ways to Compare PC Game Prices
              </Link>
            </li>
            <li>
              <Link href="/blog/how-game-deal-ratings-work">
                How Game Deal Ratings Work
              </Link>
            </li>
            <li>
              <Link href="/blog/how-to-find-historical-lowest-game-prices">
                How to Find Historical Lowest Game Prices
              </Link>
            </li>
            <li>
              <Link href="/blog/pc-game-buying-guides">
                PC Game Buying Guides
              </Link>
            </li>
          </ul>

          <h2>Frequently Asked Questions</h2>
          {FAQS.map((faq) => (
            <div key={faq.q} style={{ marginBottom: "1.25rem" }}>
              <h3 style={{ marginBottom: "0.35rem" }}>{faq.q}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

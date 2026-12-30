import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { GameFinderClient } from "@/components/GameFinderClient";
import { RelatedGuides } from "@/components/RelatedGuides";
import { JsonLd } from "@/components/JsonLd";
import { GAME_PLANNED_GUIDE_SLUGS } from "@/config/editorial-plan";
import { getSiteUrl } from "@/lib/site-url";

const FAQS = [
  {
    q: "What currency are PC game prices shown in?",
    a: "All prices on TryAndRate's PC Game Finder are displayed in US Dollars (USD) as reported by CheapShark. We never convert or estimate local currencies.",
  },
  {
    q: "How does CheapShark's Deal Rating work?",
    a: "Deal Rating is a 0–10 score computed by CheapShark based on discount percentage, current sale price, historical lowest price, and review metrics.",
  },
  {
    q: "Are the stores listed official PC game storefronts?",
    a: "CheapShark indexes authorized digital PC storefronts such as Steam, GOG, Humble Store, Green Man Gaming, Fanatical, Epic Games Store, and others.",
  },
  {
    q: "What does 'Historical Lowest Price' mean?",
    a: "It shows the lowest recorded USD price for that game in CheapShark's tracking history along with the date it occurred, helping you see whether a current sale matches past lows.",
  },
  {
    q: "Why do prices differ between stores for the same game?",
    a: "Authorized stores run independent promotional calendars, publisher sales, and store-specific discounts, so the same title can be full price on one store and discounted on another.",
  },
  {
    q: "How often are deals updated?",
    a: "TryAndRate caches CheapShark responses briefly (around 10 minutes) to keep lookups fast and respect rate limits. Storefront prices can still change at any moment before checkout.",
  },
  {
    q: "Does TryAndRate earn a commission from deal links?",
    a: "Outbound store links route through CheapShark's redirect URL (cheapshark.com/redirect) and may earn a commission for CheapShark or its partners at no extra cost to you.",
  },
];

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasQuery = Object.keys(sp).length > 0;
  const siteUrl = getSiteUrl();
  return {
    title: "PC Game Finder",
    description:
      "Search PC games to compare live store prices in USD, discount percentages, Deal Ratings, and historical lowest prices across digital storefronts.",
    alternates: { canonical: `${siteUrl}/pc-game-finder` },
    ...(hasQuery ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function PcGameFinderPage() {
  const siteUrl = getSiteUrl();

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

      <section className="page-header-band">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">PC Game Finder</span>
          </nav>

          <div style={{ maxWidth: "740px" }}>
            <span className="pill-mono" style={{ marginBottom: "0.75rem" }}>
              Powered by CheapShark &bull; All Prices in USD
            </span>
            <h1 style={{ marginBottom: "0.5rem" }}>PC Game Finder</h1>
            <p className="muted" style={{ fontSize: "1.05rem", marginBottom: 0 }}>
              Search any PC game to compare live USD prices across authorized
              digital storefronts, check historical lowest prices, and filter
              current deals by price, store, and discount percentage.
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
                  Loading PC Game Finder...
                </p>
              </div>
            }
          >
            <GameFinderClient />
          </Suspense>
        </div>
      </section>

      <section className="band-alt">
        <div className="container">
          <div className="prose-container prose">
            <h2>How PC Game Price Comparison Works</h2>
            <p>
              TryAndRate&rsquo;s PC Game Finder queries{" "}
              <a
                href="https://www.cheapshark.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                CheapShark
              </a>{" "}
              on our server to gather live promotional pricing across authorized
              digital PC storefronts. When you search for a title or open a
              game&rsquo;s store comparison table, all current offers are sorted so
              the lowest available USD price is highlighted first.
            </p>

            <h2>Understanding Deal Ratings &amp; Historical Lowest Prices</h2>
            <p>
              A large discount percentage alone does not guarantee that a sale is
              rare. CheapShark calculates a <strong>Deal Rating</strong> on a
              0&ndash;10 scale by combining the discount percentage, current sale
              price, how close the offer is to the game&rsquo;s historical lowest
              price, and review metrics. Checking the{" "}
              <strong>Historical Lowest Price</strong> and its date shows whether
              the current promotion matches previous deep discounts or if the game
              frequently drops lower during seasonal sales.
            </p>

            <h2>Why Prices Differ Between Storefronts</h2>
            <p>
              Digital PC stores such as Steam, GOG, Humble Store, Green Man
              Gaming, Fanatical, and Epic Games Store run independent promotional
              schedules. One storefront may discount a title for a weekend
              publisher spotlight while another keeps it at full retail price.
              Before purchasing, always confirm which DRM or launcher key (for
              example, a Steam key, Epic key, or DRM-free GOG installer) the
              storefront provides on its checkout page.
            </p>

            <h2>How to Filter and Compare Offers Effectively</h2>
            <p>
              Start by searching for a specific game title in the search bar
              above or browsing the active deals grid. If you are shopping on a
              budget, combine the maximum USD price filter with a minimum discount
              threshold and sort by <strong>Deal Rating</strong> or{" "}
              <strong>Lowest Price (USD)</strong>. When viewing a game&rsquo;s
              comparison table, check the highlighted cheapest store alongside the
              original retail price and historical low date—waiting for a seasonal
              sale can often save more when a title is currently well above its
              recorded low.
            </p>

            <h2>Currency, Pricing Updates &amp; Redirect Disclosure</h2>
            <p>
              All prices displayed in this tool are in <strong>US Dollars (USD)</strong>{" "}
              exactly as reported by CheapShark. TryAndRate does not convert
              currencies or estimate regional pricing. Storefront inventory,
              regional availability, and sale end times change frequently, so
              always verify the final total at checkout. Outbound store links use{" "}
              <code>cheapshark.com/redirect</code> and may earn a commission for
              CheapShark or its partners at no additional cost to you.
            </p>

            <RelatedGuides
              heading="Related PC Game Buying Guides"
              slugs={GAME_PLANNED_GUIDE_SLUGS}
            />
          </div>
        </div>
      </section>

      <section className="band-white">
        <div className="container">
          <div className="section-header-center">
            <h2>Frequently asked questions</h2>
            <p className="muted" style={{ margin: 0 }}>
              USD pricing rules, Deal Ratings, historical lows, and storefront disclosures.
            </p>
          </div>

          <div className="prose-container faq-list">
            {FAQS.map((faq, idx) => (
              <details key={faq.q} open={idx === 0} className="faq-item">
                <summary>
                  <span>{faq.q}</span>
                  <ChevronDown size={17} className="faq-chevron" aria-hidden="true" />
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getEnv } from "@/lib/env";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["about"];
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
  return {
    title: override?.seoTitle || "About TryAndRate",
    description:
      override?.metaDescription ||
      "TryAndRate is an independent blog where we try new products, websites, games, books, and tools and share honest, practical reviews and comparisons.",
    alternates: { canonical: `${siteUrl}/about` },
  };
}

export default async function AboutPage() {
  const config = await getSiteConfigData();
  const override = config.staticPages["about"];

  return (
    <StaticPageView
      title={override?.title || "About TryAndRate"}
      slug="about"
      description="Try It. Compare It. Understand It."
      overrideHtml={override?.contentHtml}
    >
      <h2>What TryAndRate Actually Does</h2>
      <p>
        TryAndRate is an independent review and consumer-information blog. We
        publish first-hand articles, hands-on impressions, and practical guides
        from trying out new <strong>products, websites, apps, video games, and
        books</strong>—helping readers decide what is worth their time and
        money before they buy or sign up.
      </p>

      <h2>What We Write About</h2>
      <ul>
        <li>
          <strong>Products &amp; Everyday Gear:</strong> Real-world testing notes,
          pros and cons, and straightforward comparisons.
        </li>
        <li>
          <strong>Websites, Apps &amp; Digital Tools:</strong> Walkthroughs of
          useful web platforms, how they work, and who they are actually for.
        </li>
        <li>
          <strong>Games &amp; Books:</strong> Honest impressions, buying guides,
          and recommendations without filler or hype.
        </li>
      </ul>

      <h2>Bonus Free Tools</h2>
      <p>
        Alongside our editorial blog, we maintain two free utility tools as an
        added advantage for our readers:
      </p>
      <ul>
        <li>
          <strong>
            <Link href="/food-ingredients-checker">Food Ingredients Checker</Link>:
          </strong>{" "}
          Look up packaged food barcodes or product names via Open Food Facts to
          inspect ingredients, allergens, additives, nutrition per 100 g,
          Nutri-Score, and NOVA groups.
        </li>
        <li>
          <strong>
            <Link href="/pc-game-finder">PC Game Finder</Link>:
          </strong>{" "}
          Search PC games and compare live USD prices, discounts, and historical
          lowest prices across digital storefronts via CheapShark.
        </li>
      </ul>

      <h2>How We Stay Transparent</h2>
      <p>
        Every article on TryAndRate is written by a human editor—never
        auto-generated. Whenever our bonus tools display third-party database
        records, we separate that data clearly from our own commentary. Read
        more in our <Link href="/editorial-policy">Editorial Policy</Link>.
      </p>
    </StaticPageView>
  );
}

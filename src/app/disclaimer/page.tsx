import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["disclaimer"];
  const siteUrl = getSiteUrl();
  return {
    title: override?.seoTitle || "Disclaimer & Disclosures",
    description:
      override?.metaDescription ||
      "Important disclosures on community-contributed food label data, non-medical advice, USD PC game pricing, and CheapShark redirect links.",
    alternates: { canonical: `${siteUrl}/disclaimer` },
  };
}

export default async function DisclaimerPage() {
  const config = await getSiteConfigData();
  const override = config.staticPages["disclaimer"];

  return (
    <StaticPageView
      title={override?.title || "Disclaimer"}
      slug="disclaimer"
      description="Important disclosures regarding food information, pricing data, and outbound links."
      overrideHtml={override?.contentHtml}
    >
      <h2>1. Not Medical or Dietary Advice</h2>
      <p>
        Information shown in the Food Ingredients Checker and related articles
        is for general informational purposes only. It is not medical,
        nutritional, or dietary advice. Product data from Open Food Facts is
        community-contributed and may be incomplete or outdated. Always check
        the physical product label before consuming any food item, especially if
        you have food allergies or intolerances.
      </p>

      <h2>2. PC Game Pricing &amp; Affiliate / Redirect Disclosure</h2>
      <p>
        All game prices are shown in USD as reported by CheapShark. Storefront
        prices, regional availability, and promotions change frequently and may
        differ at checkout. Outbound store links route through CheapShark
        (`cheapshark.com/redirect`) and may earn a commission for CheapShark or
        its partners at no extra cost to you.
      </p>
    </StaticPageView>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["terms-and-conditions"];
  const siteUrl = getSiteUrl();
  return {
    title: override?.seoTitle || "Terms & Conditions",
    description:
      override?.metaDescription ||
      "Terms and conditions governing your use of TryAndRate articles, Food Ingredients Checker, PC Game Finder, and third-party data.",
    alternates: { canonical: `${siteUrl}/terms-and-conditions` },
  };
}

export default async function TermsPage() {
  const config = await getSiteConfigData();
  const override = config.staticPages["terms-and-conditions"];

  return (
    <StaticPageView
      title={override?.title || "Terms & Conditions"}
      slug="terms-and-conditions"
      description="Terms governing your access to TryAndRate tools, data, and guides."
      overrideHtml={override?.contentHtml}
    >
      <h2>1. Acceptance of Terms</h2>
      <p>
        By accessing TryAndRate, you agree to these Terms &amp; Conditions and
        our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>

      <h2>2. Permitted Use</h2>
      <p>
        Our Food Ingredients Checker and PC Game Finder are provided for
        personal, non-commercial consumer lookup. Automated scraping, bulk
        querying, or attempting to bypass rate limits is prohibited.
      </p>

      <h2>3. Third-Party Data &amp; Licensing</h2>
      <p>
        Food product records are sourced from Open Food Facts under the Open
        Database License (ODbL) and Database Contents License (DbCL); product
        images may be licensed under CC BY-SA. PC game prices and deal links are
        sourced from CheapShark. All prices are displayed in USD as reported and
        may change at any time on third-party storefronts.
      </p>

      <h2>4. Limitation of Liability</h2>
      <p>
        TryAndRate provides information &ldquo;as is&rdquo; without warranties
        of completeness or real-time accuracy. See our{" "}
        <Link href="/disclaimer">Disclaimer</Link> for full details.
      </p>
    </StaticPageView>
  );
}

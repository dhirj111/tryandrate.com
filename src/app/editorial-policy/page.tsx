import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["editorial-policy"];
  const siteUrl = getSiteUrl();
  return {
    title: override?.seoTitle || "Editorial Policy",
    description:
      override?.metaDescription ||
      "How TryAndRate writes, reviews, and updates hands-on articles while clearly separating third-party tool data from editorial commentary.",
    alternates: { canonical: `${siteUrl}/editorial-policy` },
  };
}

export default async function EditorialPolicyPage() {
  const config = await getSiteConfigData();
  const override = config.staticPages["editorial-policy"];

  return (
    <StaticPageView
      title={override?.title || "Editorial Policy"}
      slug="editorial-policy"
      description="Our standards for accuracy, independence, and source attribution."
      overrideHtml={override?.contentHtml}
    >
      <h2>Original, Human-Written Guides</h2>
      <p>
        Every article published on TryAndRate is written, reviewed, and
        maintained by our editorial team. We do not auto-generate or bulk-publish
        articles. Guides are updated when underlying standards (such as
        Nutri-Score calculations or storefront pricing practices) change.
      </p>

      <h2>Separation of Data and Commentary</h2>
      <p>
        Product data in our Food Ingredients Checker comes from{" "}
        <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">
          Open Food Facts
        </a>{" "}
        (ODbL). Game pricing and historical low data in our PC Game Finder come
        from{" "}
        <a href="https://www.cheapshark.com" target="_blank" rel="noopener noreferrer">
          CheapShark
        </a>
        . TryAndRate displays these third-party records in clearly labeled
        sections separate from our editorial explanations.
      </p>

      <h2>No Medical, Dietary, or Financial Advice</h2>
      <p>
        Our food label tools and guides are for informational purposes only. We
        never label a food product as &ldquo;safe,&rdquo; &ldquo;unsafe,&rdquo;
        &ldquo;healthy,&rdquo; or &ldquo;unhealthy.&rdquo; Always verify
        allergen and nutrition information directly on physical product
        packaging, and consult a qualified healthcare professional for dietary
        or medical questions.
      </p>

      <h2>Corrections</h2>
      <p>
        If you spot an error in any guide or tool explanation, please reach out
        via our <Link href="/contact">Contact page</Link>.
      </p>
    </StaticPageView>
  );
}

import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { FoodCheckerClient } from "@/components/FoodCheckerClient";
import { RelatedGuides } from "@/components/RelatedGuides";
import { JsonLd } from "@/components/JsonLd";
import { FOOD_PLANNED_GUIDE_SLUGS } from "@/config/editorial-plan";
import { getSiteUrl } from "@/lib/site-url";

const FAQS = [
  {
    q: "Where does the Food Ingredients Checker get its product data?",
    a: "Product records are fetched on demand from Open Food Facts, a collaborative, non-profit food database licensed under the Open Database License (ODbL). TryAndRate does not mirror or host the full database.",
  },
  {
    q: "Why do some fields say 'Not available in the database'?",
    a: "Because Open Food Facts relies on volunteer contributors and manufacturers submitting packaging photos, some entries lack complete nutrition tables, allergen tags, or NOVA classifications. TryAndRate never guesses or fills in missing fields.",
  },
  {
    q: "Does a Nutri-Score or NOVA group mean a food is healthy or safe?",
    a: "No. Nutri-Score summarizes specific nutrient ratios per 100 g, and NOVA classifies the degree of industrial processing. Neither is medical or dietary advice, and neither guarantees allergen safety.",
  },
  {
    q: "What is the difference between declared allergens and 'may contain' traces?",
    a: "Declared allergens are intentional ingredients in the recipe. 'May contain' traces warn about potential cross-contact from shared manufacturing lines or facilities.",
  },
  {
    q: "Which barcode formats are supported?",
    a: "You can enter or scan 8-digit (EAN-8), 12-digit (UPC-A), and 13-digit (EAN-13) retail food barcodes. Check digits are validated locally before querying.",
  },
  {
    q: "Where do I find the barcode on food packaging?",
    a: "Barcodes are usually printed on the back, bottom, or side panel of boxes, cans, and wrappers as a series of vertical black bars with 8, 12, or 13 digits underneath.",
  },
  {
    q: "Can I use this tool if I have a severe food allergy?",
    a: "Use this tool only as a quick reference. Community-maintained records can lag behind recipe changes, so always read the physical product packaging before eating.",
  },
];

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    title: "Food Ingredients Checker",
    description:
      "Look up packaged food barcodes or product names to inspect ingredients, allergens, E-number additives, nutrition per 100 g, Nutri-Score, and NOVA group.",
    alternates: { canonical: `${siteUrl}/food-ingredients-checker` },
  };
}

export default function FoodIngredientsCheckerPage() {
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
                name: "Food Ingredients Checker",
                item: `${siteUrl}/food-ingredients-checker`,
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "TryAndRate Food Ingredients Checker",
            url: `${siteUrl}/food-ingredients-checker`,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            description:
              "Barcode and product name lookup tool for packaged food ingredients, allergens, additives, nutrition per 100 g, Nutri-Score, and NOVA group.",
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
            <span aria-current="page">Food Ingredients Checker</span>
          </nav>

          <div style={{ maxWidth: "740px" }}>
            <span className="pill-mono" style={{ marginBottom: "0.75rem" }}>
              Powered by Open Food Facts (ODbL) &bull; EAN-8 / UPC-A / EAN-13
            </span>
            <h1 style={{ marginBottom: "0.5rem" }}>Food Ingredients Checker</h1>
            <p className="muted" style={{ fontSize: "1.05rem", marginBottom: 0 }}>
              Enter or scan a packaged food barcode (EAN-8, UPC-A, or EAN-13) or
              search by product name to inspect its ingredients list, declared
              allergens, E-number additives, nutrition per 100 g, Nutri-Score, and
              NOVA classification.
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
                  Loading Food Ingredients Checker...
                </p>
              </div>
            }
          >
            <FoodCheckerClient />
          </Suspense>
        </div>
      </section>

      <section className="band-alt">
        <div className="container">
          <div className="prose-container prose">
            <h2>How the Food Ingredients Checker Works</h2>
            <p>
              When you enter a barcode or product name, TryAndRate validates the
              format on our server and queries the{" "}
              <a
                href="https://world.openfoodfacts.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Food Facts
              </a>{" "}
              public API. Individual product lookups are cached temporarily so we
              respect Open Food Facts&rsquo;s volunteer-run infrastructure, and
              every field is displayed as recorded in their database without
              editorial alteration.
            </p>

            <h2>How to Find a Food Barcode</h2>
            <p>
              Most packaged groceries carry a printed GS1 barcode on the back,
              side, or bottom of the container. In North America this is typically
              a 12-digit <strong>UPC-A</strong> code; in Europe, Asia, and most
              other regions it is a 13-digit <strong>EAN-13</strong> code or an
              8-digit <strong>EAN-8</strong> code on small wrappers. You can type
              the digits directly or use the camera scanner button if your device
              and browser permit camera access.
            </p>

            <h2>How to Read Each Result Section</h2>
            <ul>
              <li>
                <strong>Product Overview:</strong> Shows the product name, brand,
                package quantity, and category tags reported for that barcode.
              </li>
              <li>
                <strong>Ingredients Breakdown:</strong> Displays the raw
                ingredients statement. By labeling convention in most countries,
                ingredients appear in descending order of weight at the time of
                manufacture.
              </li>
              <li>
                <strong>Allergens vs. &ldquo;May Contain&rdquo; Traces:</strong>{" "}
                Declared allergens are ingredients intentionally included in the
                formula. &ldquo;May contain&rdquo; traces indicate potential
                cross-contact from shared production equipment or facilities.
              </li>
              <li>
                <strong>Additives &amp; E-Numbers:</strong> Lists recognized
                food-additive codes (such as E322 lecithins or E330 citric acid)
                along with their functional role—for example, emulsifier,
                preservative, acidity regulator, or color.
              </li>
              <li>
                <strong>Nutrition per 100 g / 100 ml:</strong> Standardized values
                make it easier to compare two products of different serving sizes.
                Only fields present in the database are shown.
              </li>
            </ul>

            <h2>What Nutri-Score and NOVA Measure (and Their Limits)</h2>
            <p>
              <strong>Nutri-Score</strong> is a front-of-pack summary system
              ranging from <strong>A</strong> to <strong>E</strong>. According to
              Open Food Facts documentation, it weighs nutrients to limit (energy,
              sugars, saturated fat, and salt/sodium) against components to favor
              (fiber, protein, and fruit, vegetable, or legume content) per 100 g
              or 100 ml. It does not account for individual dietary needs, portion
              size, or micronutrients.
            </p>
            <p>
              <strong>NOVA</strong> classifies foods into four groups based on the
              extent and purpose of industrial processing—from Group 1
              (unprocessed or minimally processed foods) to Group 4
              (ultra-processed formulations containing industrial additives or
              extracted substances). A Group 4 classification describes processing
              method, not whether a food is &ldquo;safe&rdquo; or
              &ldquo;unsafe.&rdquo;
            </p>

            <h2>Why Data May Be Missing or Outdated</h2>
            <p>
              Open Food Facts is community-contributed. Manufacturers also
              reformulate recipes or reuse barcodes across regions without
              updating public databases. Whenever a field is absent, TryAndRate
              explicitly states <em>&ldquo;Not available in the database&rdquo;</em>{" "}
              rather than estimating values. This tool is for informational
              reference only and is not medical or dietary advice—always check the
              physical label on the package before consuming any product.
            </p>

            <RelatedGuides
              heading="Related Food Label Guides"
              slugs={FOOD_PLANNED_GUIDE_SLUGS}
            />
          </div>
        </div>
      </section>

      <section className="band-white">
        <div className="container">
          <div className="section-header-center">
            <h2>Frequently asked questions</h2>
            <p className="muted" style={{ margin: 0 }}>
              How barcode lookups work, missing fields, Nutri-Score, and allergen safety.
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

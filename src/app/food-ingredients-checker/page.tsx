import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FoodCheckerClient } from "@/components/FoodCheckerClient";
import { JsonLd } from "@/components/JsonLd";
import { getEnv } from "@/lib/env";

const FAQS = [
  {
    q: "Where does the Food Ingredients Checker get its product data?",
    a: "All product records are fetched on demand from Open Food Facts, a collaborative, open-data food database licensed under the Open Database License (ODbL).",
  },
  {
    q: "Why do some fields say 'Not available in the database'?",
    a: "Because Open Food Facts relies on community contributions, some products lack full nutrition tables, allergen tags, or NOVA classifications. TryAndRate never guesses or fills in missing fields.",
  },
  {
    q: "Does a Nutri-Score or NOVA group mean a food is healthy or safe?",
    a: "No. Nutri-Score summarizes specific nutrient ratios per 100 g, and NOVA classifies the degree of industrial processing. Neither is medical or dietary advice, and neither guarantees allergen safety.",
  },
  {
    q: "Which barcode formats are supported?",
    a: "You can enter or scan 8-digit (EAN-8), 12-digit (UPC-A), and 13-digit (EAN-13) retail food barcodes. Check digits are validated before querying.",
  },
];

export function generateMetadata(): Metadata {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
  return {
    title: "Food Ingredients Checker — Barcode & Nutrition Label Lookup",
    description:
      "Look up packaged food ingredients, allergens, E-number additives, nutrition per 100 g, Nutri-Score, and NOVA processing groups by barcode or name.",
    alternates: { canonical: `${siteUrl}/food-ingredients-checker` },
  };
}

export default function FoodIngredientsCheckerPage() {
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

      <div className="container section">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Food Ingredients Checker</span>
        </nav>

        <header style={{ maxWidth: "740px", marginBottom: "1.5rem" }}>
          <h1>Food Ingredients Checker</h1>
          <p className="muted" style={{ fontSize: "1.05rem" }}>
            Enter or scan a packaged food barcode (EAN-8, UPC-A, or EAN-13) to
            inspect its ingredients list, declared allergens, E-number
            additives, nutrition per 100 g, Nutri-Score, and NOVA processing
            classification.
          </p>
        </header>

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

        <div className="prose-container prose" style={{ marginTop: "2.5rem" }}>
          <h2>How to Interpret Food Label Results</h2>
          <p>
            Reading packaged food labels becomes much easier once you separate
            three distinct questions: what ingredients are listed in order of
            weight, which allergens or cross-contact traces are declared, and
            how heavily the product has been formulated.
          </p>
          <ul>
            <li>
              <strong>Ingredients order:</strong> Ingredients are listed from
              highest to lowest weight before cooking or processing.
            </li>
            <li>
              <strong>Allergens vs. traces:</strong> Declared allergens are
              present in the recipe; &ldquo;may contain&rdquo; traces indicate
              shared equipment or facility cross-contact risk.
            </li>
            <li>
              <strong>Additives &amp; E-numbers:</strong> E-numbers identify
              standardized food additives such as emulsifiers, preservatives,
              acidity regulators, and colors.
            </li>
          </ul>

          <h2>Related Editorial Guides</h2>
          <p className="muted small">
            Explore our plain-language guides to food labels (published in our
            editorial blog):
          </p>
          <ul>
            <li>
              <Link href="/blog/how-to-read-food-ingredient-labels">
                How to Read Food Ingredient Labels
              </Link>
            </li>
            <li>
              <Link href="/blog/what-are-food-additives-and-e-numbers">
                What Are Food Additives and E-Numbers
              </Link>
            </li>
            <li>
              <Link href="/blog/how-to-identify-common-food-allergens">
                How to Identify Common Food Allergens
              </Link>
            </li>
            <li>
              <Link href="/blog/understanding-nutri-score">
                Understanding Nutri-Score
              </Link>
            </li>
            <li>
              <Link href="/blog/understanding-nova-groups">
                Understanding NOVA Groups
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

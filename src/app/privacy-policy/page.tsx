import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getEnv } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["privacy-policy"];
  const siteUrl = getSiteUrl();
  return {
    title: override?.seoTitle || "Privacy Policy",
    description:
      override?.metaDescription ||
      "Learn how TryAndRate handles analytics consent, contact form submissions, third-party food and game API lookups, and your GDPR privacy rights.",
    alternates: { canonical: `${siteUrl}/privacy-policy` },
  };
}

export default async function PrivacyPolicyPage() {
  const config = await getSiteConfigData();
  const override = config.staticPages["privacy-policy"];
  const contactEmail = getEnv().CONTACT_EMAIL;

  return (
    <StaticPageView
      title={override?.title || "Privacy Policy"}
      slug="privacy-policy"
      description="How we collect, use, and protect information when you use TryAndRate."
      overrideHtml={override?.contentHtml}
    >
      <h2>1. Information We Collect</h2>
      <p>
        <strong>Tool lookups:</strong> When you search for a food barcode or PC
        game title, your query is routed through our server to Open Food Facts
        or CheapShark. We temporarily cache API responses and store hashed IP
        counters for rate limiting and abuse prevention. We do not associate
        barcode scans or game searches with personal profiles.
      </p>
      <p>
        <strong>Contact form submissions:</strong> If you submit our{" "}
        <Link href="/contact">contact form</Link>, we collect your name, email
        address, subject, and message solely to respond to your inquiry.
      </p>

      <h2>2. Analytics &amp; Advertising</h2>
      <p>
        We use Google Analytics 4 (GA4) with Google Consent Mode v2. Analytics
        storage is denied by default and GA4 scripts load only if you grant
        consent via our cookie banner or{" "}
        <Link href="/cookie-policy">Cookie Policy</Link> settings.
      </p>
      <p>
        If advertising via Google AdSense is enabled on TryAndRate, Google and
        its partners may use cookies or similar technologies to serve and
        measure ads in accordance with your consent choices.
      </p>

      <h2>3. Third-Party Data Sources &amp; Outbound Links</h2>
      <ul>
        <li>
          Food lookup requests query{" "}
          <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">
            Open Food Facts
          </a>
          .
        </li>
        <li>
          PC game pricing requests query{" "}
          <a href="https://www.cheapshark.com" target="_blank" rel="noopener noreferrer">
            CheapShark
          </a>
          . Clicking a store deal link redirects through CheapShark to the
          respective digital storefront.
        </li>
      </ul>

      <h2>4. Your Rights (GDPR / UK GDPR)</h2>
      <p>
        Depending on your location, you may have the right to access, correct,
        or request deletion of personal data you submitted via our contact form,
        or to withdraw cookie consent at any time using the &ldquo;Cookie
        settings&rdquo; link in our footer.
      </p>
      {contactEmail && (
        <p>
          Privacy inquiries can be sent to{" "}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a> or through our{" "}
          <Link href="/contact">contact page</Link>.
        </p>
      )}
    </StaticPageView>
  );
}

import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["cookie-policy"];
  const siteUrl = getSiteUrl();
  return {
    title: override?.seoTitle || "Cookie Policy",
    description:
      override?.metaDescription ||
      "Details on how TryAndRate uses essential browser storage, Google Analytics 4 with Consent Mode v2, and optional advertising cookies.",
    alternates: { canonical: `${siteUrl}/cookie-policy` },
  };
}

export default async function CookiePolicyPage() {
  const config = await getSiteConfigData();
  const override = config.staticPages["cookie-policy"];

  return (
    <StaticPageView
      title={override?.title || "Cookie Policy"}
      slug="cookie-policy"
      description="Details on cookies, local storage, and how to manage your consent preferences."
      overrideHtml={override?.contentHtml}
    >
      <h2>1. Essential Storage</h2>
      <p>
        TryAndRate stores essential UI and consent preferences in browser{" "}
        <code>localStorage</code>: <code>tr_cookie_consent_v1</code> remembers
        whether you accepted or rejected optional cookies, and{" "}
        <code>tr_theme</code> remembers your Day or Night mode theme choice.
      </p>

      <h2>2. Analytics Cookies (GA4 &amp; Consent Mode v2)</h2>
      <p>
        When enabled and only after you click &ldquo;Accept analytics,&rdquo;
        Google Analytics 4 sets cookies (such as <code>_ga</code>) to measure
        aggregate page views and tool usage. All analytics storage defaults to{" "}
        <code>denied</code> until you consent.
      </p>

      <h2>3. Advertising Cookies</h2>
      <p>
        When Google AdSense is enabled on TryAndRate, Google and third-party
        vendors may use cookies to serve ads based on your prior visits or
        measure ad performance, subject to your consent preferences.
      </p>

      <h2>4. Managing Your Choice</h2>
      <p>
        You can change or withdraw your consent at any time by clicking{" "}
        <strong>&ldquo;Cookie settings&rdquo;</strong> in the website footer.
      </p>
    </StaticPageView>
  );
}

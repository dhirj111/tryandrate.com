import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageView } from "@/components/StaticPageView";
import { getSiteConfigData } from "@/lib/articles";
import { getEnv } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfigData();
  const override = config.staticPages["privacy-policy"];
  const siteUrl = getSiteUrl();
  return {
    title: override?.seoTitle || "Privacy Policy",
    description:
      override?.metaDescription ||
      "Complete TryAndRate Privacy Policy covering tool lookups, camera barcode scanning, GA4 Consent Mode v2, AdSense readiness, Touchpad Pilot telemetry, retention, and GDPR rights.",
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
      badgeText="Last Updated: December 30, 2026"
      description="How TryAndRate collects, processes, protects, and deletes information across our website, consumer tools, editorial blog, and Windows desktop software."
      overrideHtml={override?.contentHtml}
    >
      <p className="muted small">
        <strong>Data Controller:</strong> TryAndRate (
        <a href="https://tryandrate.com">https://tryandrate.com</a>)
        {contactEmail ? (
          <>
            {" "}
            &middot; <strong>Privacy Contact:</strong>{" "}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </>
        ) : null}{" "}
        &middot; <strong>Software Support:</strong>{" "}
        <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
          {TOUCHPAD_PILOT_CONFIG.supportEmail}
        </a>
      </p>

      <h2>1. Scope &amp; Core Privacy Commitment</h2>
      <p>
        This Privacy Policy explains what happens to your information when you
        visit <strong>tryandrate.com</strong>, read our articles, use our{" "}
        <Link href="/food-ingredients-checker">Food Ingredients Checker</Link>{" "}
        or <Link href="/pc-game-finder">PC Game Finder</Link>, submit our{" "}
        <Link href="/contact">Contact Form</Link>, or download{" "}
        <Link href="/touchpadpilot">Touchpad Pilot</Link> (which also maintains
        its own product-specific{" "}
        <Link href="/touchpadpilot/privacy">Touchpad Pilot Privacy Policy</Link>
        ).
      </p>
      <p>
        We do <strong>not</strong> require user accounts, do not sell personal
        data, and do not load optional analytics or advertising cookies unless
        you have granted consent where required.
      </p>

      <h2>2. Information We Process &amp; How It Works</h2>
      <ul>
        <li>
          <strong>Consumer Tool Lookups (Food &amp; Game APIs):</strong> When
          you search a barcode, packaged food name, PC game title, or price
          filter, your query is validated and routed through TryAndRate&rsquo;s
          server handlers to{" "}
          <a
            href="https://world.openfoodfacts.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Food Facts
          </a>{" "}
          or{" "}
          <a
            href="https://www.cheapshark.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            CheapShark
          </a>{" "}
          so your browser does not contact those APIs directly during searches.
          Individual lookup responses are cached temporarily to respect upstream
          rate limits, and searches are never tied to user profiles.
        </li>
        <li>
          <strong>On-Device Camera Barcode Scanner:</strong> If you tap the
          camera scanner inside the Food Ingredients Checker, your browser
          requests camera permission solely to decode the barcode locally using
          your device&rsquo;s Web <code>BarcodeDetector</code> API or client-side
          decoder. Camera video frames remain strictly on your device and are{" "}
          <strong>never uploaded, transmitted, or stored</strong> by TryAndRate.
        </li>
        <li>
          <strong>Abuse Prevention &amp; Hashed IP Rate Limiting:</strong> To
          prevent automated scraping and spam, public endpoints (tool lookups,
          contact submissions, and software telemetry) enforce temporary per-IP
          request limits using a one-way truncated <code>SHA-256</code> hash (
          <code>ipHash</code>). Raw visitor IP addresses are not written into our
          MongoDB rate-limit records, and limit entries expire automatically.
        </li>
        <li>
          <strong>Contact Form Submissions:</strong> When you send a message via{" "}
          <Link href="/contact">/contact</Link>, we collect your name, email
          address, subject, message text, submission timestamp, and hashed IP
          identifier solely to read and respond to your inquiry. Spam checks
          (honeypot field and minimum fill-time validation) run without
          third-party CAPTCHA trackers.
        </li>
        <li>
          <strong>Touchpad Pilot Desktop App &amp; Optional Telemetry:</strong>{" "}
          Touchpad Pilot runs locally on Windows 10/11 and never logs keystrokes,
          screen contents, files, or browsing history. Only if optional startup
          telemetry remains enabled inside <em>Settings &rarr; General &amp; HUD</em>,
          the app sends a lightweight ping containing an anonymous random UUID (
          <code>installId</code>), app version, Windows build string, touchpad
          input mode (<code>Precision</code> or <code>Universal</code>), and
          trial/license status. Paid checkout is handled separately by our
          Merchant of Record (Dodo Payments / Paddle), which processes billing
          information and tax receipts; TryAndRate never stores payment card
          numbers.
        </li>
        <li>
          <strong>Site Administration:</strong> Protected administrative routes (
          <code>/admin</code>) use strict <code>httpOnly</code> session cookies
          and CSRF tokens intended solely for site editors and are never set for
          public readers.
        </li>
      </ul>

      <h2>3. Legal Bases for Processing (GDPR / UK GDPR)</h2>
      <p>Where the GDPR or UK GDPR applies, we process data on these bases:</p>
      <ul>
        <li>
          <strong>Consent (Art. 6(1)(a)):</strong> Optional Google Analytics 4
          measurement cookies and future advertising cookies (when enabled),
          which remain denied until you opt in.
        </li>
        <li>
          <strong>Legitimate Interests (Art. 6(1)(f)):</strong> Protecting our
          tools and forms against abuse via hashed IP rate limiting, caching
          public API responses for performance, and replying to editorial or
          support inquiries you initiate.
        </li>
        <li>
          <strong>Performance of a Contract (Art. 6(1)(b)):</strong> Supporting
          Touchpad Pilot license activations, updates, and 14-day refund
          requests.
        </li>
        <li>
          <strong>Legal Obligations (Art. 6(1)(c)):</strong> Tax, accounting,
          and transaction records maintained by our Merchant of Record where
          applicable.
        </li>
      </ul>

      <h2>4. Cookies, Local Browser Storage &amp; Consent Mode v2</h2>
      <p>
        TryAndRate uses minimal essential browser storage alongside strict
        consent controls:
      </p>
      <ul>
        <li>
          <strong>Essential Preferences (<code>localStorage</code>):</strong>{" "}
          <code>tr_cookie_consent_v1</code> remembers your cookie banner choice (
          <code>granted</code> or <code>denied</code>), and <code>tr_theme</code>{" "}
          remembers your Day/Night display theme preference. Neither key tracks
          you across other websites.
        </li>
        <li>
          <strong>Google Analytics 4 (GA4) with Consent Mode v2:</strong> When
          GA4 is enabled, all four Google Consent Mode v2 signals (
          <code>analytics_storage</code>, <code>ad_storage</code>,{" "}
          <code>ad_user_data</code>, and <code>ad_personalization</code>) are
          initialized to <code>denied</code> by default. GA4 scripts do not load
          unless you click &ldquo;Accept analytics.&rdquo; When enabled, custom
          product events (<code>tool_search</code>, <code>barcode_scan</code>,{" "}
          <code>deal_click</code>, <code>outbound_click</code>,{" "}
          <code>article_read</code>, and <code>contact_submit</code>) omit raw
          barcodes, message contents, and personal identifiers.
        </li>
        <li>
          <strong>Advertising &amp; Google AdSense:</strong> Advertising is
          currently off while TryAndRate prepares for review. When Google
          AdSense is enabled, Google and third-party ad partners may place
          cookies or use device identifiers to serve personalized or
          non-personalized ads based on your consent selection (managed with a
          Google-certified Consent Management Platform for EEA/UK visitors). You
          can manage Google ad personalization at{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            adssettings.google.com
          </a>{" "}
          or via the <strong>&ldquo;Cookie settings&rdquo;</strong> link in
          our footer.
        </li>
      </ul>
      <p>
        See our <Link href="/cookie-policy">Cookie Policy</Link> for additional
        details.
      </p>

      <h2>5. Third-Party Services &amp; Data Recipients</h2>
      <ul>
        <li>
          <strong>Open Food Facts:</strong> Receives food product search queries
          requested by our server (data licensed under ODbL / DbCL; images may be
          CC BY-SA).
        </li>
        <li>
          <strong>CheapShark &amp; Digital Game Storefronts:</strong> Receives PC
          game lookup queries requested by our server. Clicking an outbound deal
          button links through <code>cheapshark.com/redirect</code> to third-party
          storefronts and may earn CheapShark or its partners a commission.
        </li>
        <li>
          <strong>MongoDB Atlas &amp; Cloud Hosting:</strong> Stores published
          editorial articles, media assets, contact messages, transient API
          caches, hashed rate-limit windows, and anonymous Touchpad Pilot install
          records over encrypted connections.
        </li>
        <li>
          <strong>Google LLC:</strong> Only when GA4 consent is granted or
          AdSense is active.
        </li>
        <li>
          <strong>Dodo Payments / Paddle (Merchant of Record):</strong> Handles
          paid software checkout, VAT/sales tax calculation, and invoicing for
          Touchpad Pilot.
        </li>
      </ul>

      <h2>6. Data Retention Schedule</h2>
      <div className="table-scroll-wrap">
        <table>
          <thead>
            <tr>
              <th>Data Category</th>
              <th>Purpose</th>
              <th>Retention Period</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Food product API cache</td>
              <td>Reduce upstream Open Food Facts load</td>
              <td>Up to 24 hours (automatic TTL expiry)</td>
            </tr>
            <tr>
              <td>PC game deal API cache</td>
              <td>Keep USD deal tables responsive</td>
              <td>~10 minutes for deals; longer for store lists (TTL expiry)</td>
            </tr>
            <tr>
              <td>Hashed IP rate-limit counters</td>
              <td>Abuse &amp; scraping protection</td>
              <td>60 seconds to 1 hour (automatic TTL expiry)</td>
            </tr>
            <tr>
              <td>Contact form messages</td>
              <td>Reply to reader &amp; support inquiries</td>
              <td>Retained while resolving or until archived/deleted on request</td>
            </tr>
            <tr>
              <td>Touchpad Pilot anonymous telemetry</td>
              <td>Version compatibility &amp; install counts</td>
              <td>Anonymous UUID retained until deletion requested</td>
            </tr>
            <tr>
              <td>Consent &amp; theme keys</td>
              <td>Remember cookie &amp; UI choices</td>
              <td>In your browser until cleared or updated via Cookie settings</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>7. Security Safeguards &amp; International Transfers</h2>
      <p>
        All public traffic to TryAndRate is served over HTTPS with HSTS, strict
        Content Security Policy (CSP) headers, Zod input validation, sanitized
        HTML rendering, and one-way hashed IP abuse controls. Because our hosting,
        database, and third-party API providers may operate globally, data may
        be processed outside your country of residence subject to contractual
        and technical safeguards.
      </p>

      <h2>8. Your Privacy Rights (GDPR, UK GDPR &amp; US State Laws)</h2>
      <p>
        Depending on your jurisdiction, you have the right to:
      </p>
      <ul>
        <li>
          <strong>Access &amp; Portability:</strong> Request confirmation and a
          copy of personal data you submitted via our contact form.
        </li>
        <li>
          <strong>Correction &amp; Deletion:</strong> Request correction or
          erasure of contact submissions or deletion of an anonymous Touchpad
          Pilot telemetry <code>installId</code>.
        </li>
        <li>
          <strong>Withdraw Consent &amp; Opt Out:</strong> Change or withdraw
          analytics/advertising cookie consent at any time using the{" "}
          <strong>&ldquo;Cookie settings&rdquo;</strong> button in our footer.
        </li>
        <li>
          <strong>Restriction, Objection &amp; Complaints:</strong> Object to
          legitimate-interest processing or lodge a complaint with your local
          data protection authority (for example, the ICO in the UK or your EU
          supervisory authority).
        </li>
        <li>
          <strong>Non-Discrimination:</strong> Exercising privacy rights never
          affects access to our free tools or editorial guides, and we never sell
          or share personal information for cross-context behavioral profiling
          without consent.
        </li>
      </ul>

      <h2>9. Children&rsquo;s Privacy</h2>
      <p>
        TryAndRate is a general-audience publication and utility site not
        directed at children under 13 (or under 16 where required by local law).
        We do not knowingly collect personal information from children. If you
        believe a child submitted personal details through our contact form,
        contact us so we can delete the record promptly.
      </p>

      <h2>10. Policy Updates &amp; Contact Information</h2>
      <p>
        We may update this Privacy Policy as features, legal requirements, or
        third-party integrations evolve, updating the revision date at the top
        of this page.
      </p>
      <p>
        To exercise any privacy right or ask a question about this policy, reach
        us via our <Link href="/contact">Contact Form</Link>
        {contactEmail ? (
          <>
            , by email at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </>
        ) : null}
        , or for Touchpad Pilot matters at{" "}
        <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
          {TOUCHPAD_PILOT_CONFIG.supportEmail}
        </a>
        .
      </p>
    </StaticPageView>
  );
}

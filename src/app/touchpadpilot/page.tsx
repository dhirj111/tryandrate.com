import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  Download,
  FileArchive,
  Gamepad2,
  Layers,
  MicOff,
  ShieldCheck,
  Sliders,
  Sparkles,
  Volume2,
} from "lucide-react";
import styles from "./touchpadpilot.module.css";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import { getSiteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/JsonLd";
import { TouchpadSimulator } from "@/components/TouchpadSimulator";
import { TouchpadPilotScreenshots } from "@/components/TouchpadPilotScreenshots";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/touchpadpilot`;
  const title =
    "Touchpad Pilot — Turn Your Windows Touchpad into a Smart Control Deck | TryAndRate";
  const description =
    "Adjust screen brightness, system volume, media playback, mic mute, and custom shortcuts directly from your Windows 10/11 Precision Touchpad. 14-day free trial, $12/year.";

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: pageUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      url: pageUrl,
      siteName: "TryAndRate",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

const FEATURES = [
  {
    icon: Sliders,
    title: "1. Always-Available Edge Controls",
    body: "Slide the left edge for screen brightness, the right edge for master volume, and tap any of the 4 edge corners without changing modes—or customize every trigger in Settings.",
    badge: "Zero Setup",
  },
  {
    icon: Layers,
    title: "2. Instant Control Overlay (Ctrl / CapsLock)",
    body: "Double-tap Ctrl or hold CapsLock to pause cursor drift for precision media scrubbing, Play/Pause, Speed Up/Down, Fullscreen, and 5 top shortcuts (Screenshot Win+PrtScn, Desktop, Task View, Lock, Settings).",
    badge: "Overlay Deck",
  },
  {
    icon: Volume2,
    title: "3. Live Windows 11-Style HUD Bars",
    body: "Clean edge-docked brightness, volume, timeline, and action pills appear strictly while touching and disappear immediately afterward so nothing blocks your workspace.",
    badge: "Auto-Hide HUD",
  },
  {
    icon: MicOff,
    title: "4. Live Microphone Mute & Status",
    body: "Mute or unmute your active microphone straight from a touchpad corner or overlay button, paired with a live sidebar and tray status readout during calls.",
    badge: "Call Ready",
  },
  {
    icon: Gamepad2,
    title: "5. Per-App Profiles & Game Auto-Pause",
    body: "Swap top button layouts automatically as you switch between browsers, media players, Zoom, Teams, or Discord, and auto-pause inside fullscreen games or excluded apps.",
    badge: "Per-App Logic",
  },
  {
    icon: Sparkles,
    title: "6. Precision Raw Input + Universal Fallback",
    body: "Reads native Windows Precision Touchpad HID coordinates (Usage Page 0x0D / 0x05) for responsive zone tracking, with automatic Universal fallback on older touchpads.",
    badge: "Raw Input HID",
  },
  {
    icon: FileArchive,
    title: "7. Built-In Updater & 1-Click Bug Report",
    body: "Verifies release manifests with SHA-256 checksums before updating, and exports a sanitized local diagnostic .zip (license keys excluded) ready to email help@tryandrate.com.",
    badge: "v0.1.0 Updater",
  },
];

const FAQS = [
  {
    question: "How does the 14-day free trial work?",
    answer:
      "Every full feature of Touchpad Pilot unlocks immediately after installation for 14 days with zero credit card required and no feature lockouts. When your trial ends, you can purchase an annual license key to continue using Pro features.",
  },
  {
    question: "Does Touchpad Pilot work offline after activation?",
    answer:
      "Yes. Your signed TP1... license key is verified offline right on your Windows PC using cryptographic signature verification. An internet connection is only used if you manually check for updates or leave optional anonymous startup telemetry enabled.",
  },
  {
    question: "What touchpads and Windows versions are supported?",
    answer:
      "Touchpad Pilot runs on 64-bit Windows 10 (1809+) and Windows 11 with .NET Framework 4.8. It reads native Windows Precision Touchpad Raw Input (Usage Page 0x0D / 0x05) for multi-zone accuracy and automatically falls back to Universal mode on older non-Precision touchpads.",
  },
  {
    question: "Will edge controls interfere with normal cursor movement or scrolling?",
    answer:
      "No. The main center area of your touchpad always moves the pointer normally and native two-finger scrolling stays untouched. If you prefer zero active edges while typing or browsing, switch to Double-Tap Ctrl or CapsLock Hold trigger mode anytime.",
  },
  {
    question: "How do I receive and activate my paid license?",
    answer:
      "Immediately after checkout confirmation, your signed offline license key (starting with TP1...) is delivered by email. Open Touchpad Pilot from the Windows system tray, go to Licensing & Trial, paste the key, and click Activate.",
  },
  {
    question: "How do refunds work if it doesn't suit my laptop?",
    answer:
      "Every purchase includes a 14-day money-back guarantee on top of the 14-day free trial. Email help@tryandrate.com with your order ID or purchase email within 14 days of purchase for a full refund back to your original payment method within 5–7 business days.",
  },
  {
    question: "What happens when a new Touchpad Pilot update releases?",
    answer:
      "You receive all updates during your annual license term. Touchpad Pilot includes a built-in updater that checks our SHA-256 verified manifest so you can update cleanly in one click.",
  },
];

export default function TouchpadPilotPage() {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/touchpadpilot`;
  const checkoutHref =
    TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl ||
    TOUCHPAD_PILOT_CONFIG.paddleCheckoutUrl ||
    "#buy";
  const hasLiveCheckout = Boolean(
    TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl || TOUCHPAD_PILOT_CONFIG.paddleCheckoutUrl
  );

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Touchpad Pilot",
    url: pageUrl,
    image: `${siteUrl}/touchpadpilot/media/logo.png`,
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "UtilitiesApplication",
    softwareVersion: TOUCHPAD_PILOT_CONFIG.version,
    downloadUrl: `${siteUrl}${TOUCHPAD_PILOT_CONFIG.installerUrl}`,
    offers: {
      "@type": "Offer",
      price: "12.00",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: "TryAndRate",
      url: siteUrl,
      email: TOUCHPAD_PILOT_CONFIG.supportEmail,
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={faqJsonLd} />

      <div className={styles.tpContainer}>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroBrandLockup}>
            <img
              src="/touchpadpilot/media/logo.png"
              alt="Touchpad Pilot app logo"
              width={64}
              height={64}
              className={styles.heroLogo}
            />
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span className={styles.tabular}>
                Windows 10 &amp; 11 · v{TOUCHPAD_PILOT_CONFIG.version}
              </span>
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            Turn Your Windows Touchpad into a{" "}
            <span className={styles.heroAccent}>Smart Control Deck</span>
          </h1>

          <p className={styles.heroSub}>
            Slide your laptop touchpad edges for brightness, speaker volume, and
            video scrubbing, mute calls in one corner tap, and run per-app
            shortcuts—lightweight, offline-licensed, and zero cursor interference.
          </p>

          <div className={styles.heroActions}>
            <a
              href={TOUCHPAD_PILOT_CONFIG.installerUrl}
              download
              className={`${styles.btnPrimary} ${styles.btnLarge}`}
            >
              <Download size={18} aria-hidden="true" />
              <span>Download Installer (Windows 10/11)</span>
            </a>

            <a
              href="#buy"
              className={`${styles.btnSecondary} ${styles.btnLarge}`}
            >
              <span className={styles.tabular}>Buy Pro — $12 USD/year</span>
            </a>
          </div>

          <div className={styles.trustStrip}>
            <span className={styles.trustItem}>
              <Check size={15} className={styles.trustCheck} aria-hidden="true" />
              14-Day Free Trial (No Card)
            </span>
            <span className={`${styles.trustItem} ${styles.tabular}`}>
              <Check size={15} className={styles.trustCheck} aria-hidden="true" />
              {TOUCHPAD_PILOT_CONFIG.installerSize} Clean Installer
            </span>
            <span className={styles.trustItem}>
              <Check size={15} className={styles.trustCheck} aria-hidden="true" />
              Windows 10 (1809+) &amp; 11 (64-bit)
            </span>
            <span className={styles.trustItem}>
              <Check size={15} className={styles.trustCheck} aria-hidden="true" />
              14-Day Money-Back Guarantee
            </span>
          </div>
        </section>

        {/* Animated Preview */}
        <section id="preview" className={styles.section} style={{ paddingTop: "0.75rem" }}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              See How Touchpad Pilot Works at a Glance
            </h2>
            <p className={styles.sectionLead}>
              Left edge controls brightness, right edge controls volume, bottom
              strip scrubs media, and corners trigger instant actions—while the
              center keeps normal cursor movement untouched.
            </p>
          </div>
          <TouchpadSimulator />
        </section>

        {/* Real Windows App Screenshots */}
        <section id="screenshots" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Inside the Native Windows App
            </h2>
            <p className={styles.sectionLead}>
              Configure edge zone widths, customize every corner and top strip
              button, and assign per-app shortcut profiles in seconds.
            </p>
          </div>
          <TouchpadPilotScreenshots />
        </section>

        {/* Core Features */}
        <section id="features" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Fast Hardware Control Without Getting in Your Way
            </h2>
            <p className={styles.sectionLead}>
              Built around Windows Precision Touchpad Raw Input so ordinary
              pointing and two-finger scrolling always behave natively.
            </p>
          </div>

          <div className={styles.featureGrid}>
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className={styles.featureCard}>
                  <div className={styles.featureHeaderRow}>
                    <div className={styles.featureIcon}>
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <span className={styles.featureBadge}>{feat.badge}</span>
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Download Options & Verification */}
        <section id="downloads" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Download Touchpad Pilot{" "}
              <span className={styles.tabular}>v{TOUCHPAD_PILOT_CONFIG.version}</span>
            </h2>
            <p className={styles.sectionLead}>
              Requires Windows 10 (1809+) or Windows 11 (64-bit, .NET Framework
              4.8 built into Windows). No administrator rights required.
            </p>
          </div>

          <div className={styles.downloadGrid}>
            <div className={styles.downloadCardPrimary}>
              <span className={styles.pricingTag}>Recommended</span>
              <h3>Touchpad Pilot Installer (Inno Setup)</h3>
              <p className={styles.downloadDesc}>
                Full self-contained offline installer (
                <span className={styles.tabular}>{TOUCHPAD_PILOT_CONFIG.installerSize}</span>
                ) with Start Menu shortcut, optional Launch at Sign-In toggle, and a
                clean standard Windows uninstaller.
              </p>
              <a
                href={TOUCHPAD_PILOT_CONFIG.installerUrl}
                download
                className={`${styles.btnPrimary} ${styles.btnLarge}`}
              >
                <Download size={18} aria-hidden="true" />
                <span className={styles.tabular}>
                  Download Setup ({TOUCHPAD_PILOT_CONFIG.installerSize})
                </span>
              </a>
              <details className={styles.checksumDetails}>
                <summary>Verify SHA-256 Checksum &amp; Release Info</summary>
                <div className={styles.checksumBox}>
                  <div className={styles.tabular}>
                    <strong>Version:</strong> {TOUCHPAD_PILOT_CONFIG.version} &middot;{" "}
                    <strong>Size:</strong> {TOUCHPAD_PILOT_CONFIG.installerSize}
                  </div>
                  <div className={styles.checksumCodeWrap}>
                    <strong>SHA-256:</strong>{" "}
                    <code>{TOUCHPAD_PILOT_CONFIG.installerSha256}</code>
                  </div>
                </div>
              </details>
            </div>

            <div className={styles.downloadCardSecondary}>
              <span className={styles.downloadAltTag}>Fast Bootstrapper</span>
              <h3>Touchpad Pilot Web Installer</h3>
              <p className={styles.downloadDesc}>
                Tiny online bootstrapper (
                <span className={styles.tabular}>{TOUCHPAD_PILOT_CONFIG.webInstallerSize}</span>
                ) that automatically downloads the verified{" "}
                <span className={styles.tabular}>v{TOUCHPAD_PILOT_CONFIG.version}</span>{" "}
                package and launches setup.
              </p>
              <a
                href={TOUCHPAD_PILOT_CONFIG.webInstallerUrl}
                download
                className={`${styles.btnSecondary} ${styles.btnLarge}`}
              >
                <Download size={18} aria-hidden="true" />
                <span className={styles.tabular}>
                  Download Web Installer ({TOUCHPAD_PILOT_CONFIG.webInstallerSize})
                </span>
              </a>
              <details className={styles.checksumDetails}>
                <summary>Verify SHA-256 Checksum &amp; Manifest</summary>
                <div className={styles.checksumBox}>
                  <div className={styles.tabular}>
                    <strong>Version:</strong> {TOUCHPAD_PILOT_CONFIG.version} &middot;{" "}
                    <strong>Size:</strong> {TOUCHPAD_PILOT_CONFIG.webInstallerSize}
                  </div>
                  <div className={styles.checksumCodeWrap}>
                    <strong>SHA-256:</strong>{" "}
                    <code>{TOUCHPAD_PILOT_CONFIG.webInstallerSha256}</code>
                  </div>
                  <div style={{ marginTop: "0.4rem" }}>
                    <a href="/touchpadpilot/version.json" style={{ color: "#4F8CFF" }}>
                      View Auto-Updater Manifest (version.json)
                    </a>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Trial to Pro in 3 Simple Steps</h2>
            <p className={styles.sectionLead}>
              Test every feature on your own laptop for 14 days before paying.
            </p>
          </div>

          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <span className={`${styles.stepNum} ${styles.tabular}`}>1</span>
              <h3>Install &amp; Try Free for 14 Days</h3>
              <p>
                Download Touchpad Pilot and run it on Windows 10 or 11. All
                sliders, shortcut overlays, and app profiles unlock immediately
                with no credit card required.
              </p>
            </div>

            <div className={styles.stepCard}>
              <span className={`${styles.stepNum} ${styles.tabular}`}>2</span>
              <h3>Purchase Annual Pro License ($12/year)</h3>
              <p>
                Complete checkout through our Merchant of Record. Applicable
                local taxes/VAT are shown clearly before payment, and your
                signed <code>TP1...</code> license key arrives by email.
              </p>
            </div>

            <div className={styles.stepCard}>
              <span className={`${styles.stepNum} ${styles.tabular}`}>3</span>
              <h3>Activate Offline in One Click</h3>
              <p>
                Open Touchpad Pilot from your system tray, open{" "}
                <strong>Licence &amp; Trial</strong>, paste your key, and click{" "}
                <strong>Activate</strong>—verified completely offline.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing & Checkout */}
        <section id="buy" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Simple, Transparent Pricing</h2>
            <p className={styles.sectionLead}>
              Zero hidden fees, zero upsells, and a full 14-day trial upfront.
            </p>
          </div>

          <div className={styles.pricingComparisonGrid}>
            {/* Free Trial Card */}
            <div className={styles.pricingCard}>
              <span className={styles.downloadAltTag}>Evaluate Everything First</span>
              <h3 className={styles.pricingTitle}>14-Day Free Trial</h3>
              <div className={`${styles.priceRow} ${styles.tabular}`}>
                <span className={styles.priceAmount}>$0</span>
                <span className={styles.pricePeriod}>for 14 days</span>
              </div>
              <p className={styles.pricingSubnote}>
                No credit card required. Full feature access immediately on
                install with zero artificial feature locks.
              </p>

              <ul className={styles.checkList}>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>All Always-On Edge Sliders &amp; Overlay Deck</span>
                </li>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>4 Edge Buttons + 5 Top Overlay Action Pills</span>
                </li>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>Per-App Profiles &amp; Fullscreen Game Auto-Pause</span>
                </li>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>Windows 10/11 Precision Engine + Universal Fallback</span>
                </li>
              </ul>

              <a
                href={TOUCHPAD_PILOT_CONFIG.installerUrl}
                download
                className={`${styles.btnSecondary} ${styles.btnLarge}`}
                style={{ width: "100%" }}
              >
                <Download size={18} aria-hidden="true" />
                <span>Start Free Trial Now</span>
              </a>
            </div>

            {/* Annual Pro Card */}
            <div className={`${styles.pricingCard} ${styles.pricingCardFeatured}`}>
              <span className={styles.pricingTag}>Pro Annual License</span>
              <h3 className={styles.pricingTitle}>Touchpad Pilot Pro</h3>
              <div className={`${styles.priceRow} ${styles.tabular}`}>
                <span className={styles.priceAmount}>$12</span>
                <span className={styles.pricePeriod}>USD / year</span>
              </div>
              <p className={styles.pricingSubnote}>
                Billed annually at <strong>$12 USD/year per device</strong>.
                Applicable local taxes/VAT are calculated transparently at
                checkout.
              </p>

              <ul className={styles.checkList}>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>1 active Windows 10/11 PC license</span>
                </li>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>Instant email delivery of offline TP1... key</span>
                </li>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>All v0.x updates and bug fixes included</span>
                </li>
                <li>
                  <Check size={17} className={styles.checkIcon} aria-hidden="true" />
                  <span>14-Day Money-Back Guarantee (help@tryandrate.com)</span>
                </li>
              </ul>

              {hasLiveCheckout ? (
                <a
                  href={checkoutHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-paddle-price={TOUCHPAD_PILOT_CONFIG.paddlePriceId || undefined}
                  className={`${styles.btnPrimary} ${styles.btnLarge}`}
                  style={{ width: "100%" }}
                >
                  <span>Buy Pro License — $12 USD/year</span>
                </a>
              ) : (
                <div className={styles.checkoutNotice}>
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>
                    Merchant checkout integration (Dodo Payments / Paddle) goes
                    live once merchant verification completes. Download and enjoy
                    the full 14-day trial right now—zero card needed.
                  </span>
                </div>
              )}

              <div className={styles.fulfillmentBox}>
                <strong>Fulfillment &amp; Activation:</strong> Immediately after
                payment confirmation, your signed offline license key (
                <code>TP1...</code>) is delivered by email. Paste it once inside{" "}
                <em>Touchpad Pilot &rarr; Licence &amp; Trial &rarr; Activate</em>{" "}
                to unlock full access offline.
              </div>

              <div className={styles.pricingLegalLinks}>
                <Link href="/touchpadpilot/terms">Terms of Service</Link>
                <span>&middot;</span>
                <Link href="/touchpadpilot/privacy">Privacy Policy</Link>
                <span>&middot;</span>
                <Link href="/touchpadpilot/refund-policy">
                  14-Day Refund Policy
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
            <p className={styles.sectionLead}>
              Answers about compatibility, offline licensing, refunds, and daily
              use.
            </p>
          </div>

          <div className={styles.faqList}>
            {FAQS.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

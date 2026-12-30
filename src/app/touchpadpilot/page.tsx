import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Download,
  FileArchive,
  Gamepad2,
  Layers,
  MicOff,
  MousePointerClick,
  ShieldCheck,
  Sliders,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import styles from "./touchpadpilot.module.css";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import { getSiteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/JsonLd";
import { TouchpadSimulator } from "@/components/TouchpadSimulator";
import { TouchpadPilotScreenshots } from "@/components/TouchpadPilotScreenshots";
import { CopyHashButton } from "@/components/CopyHashButton";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/touchpadpilot`;
  const title =
    "Touchpad Pilot — Windows 10 & 11 Edge Controls & Shortcut Deck | TryAndRate";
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
    body: "Slide the left edge for screen brightness, the right edge for master volume, and tap any of the 4 edge corners without changing modes—or adjust every width in Settings.",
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
    body: "Edge-docked brightness, volume, timeline, and action pills appear strictly while touching and disappear automatically so nothing blocks your workspace.",
    badge: "Auto-Hide HUD",
  },
  {
    icon: MicOff,
    title: "4. Live Microphone Mute & Status",
    body: "Mute or unmute your active microphone straight from a touchpad corner or overlay button, backed by a live tray and sidebar status readout during calls.",
    badge: "Call Ready",
  },
  {
    icon: Gamepad2,
    title: "5. Per-App Profiles & Game Auto-Pause",
    body: "Swap top button presets automatically as you switch between browsers, video players, Zoom, Teams, or Discord, and auto-pause inside fullscreen games or excluded apps.",
    badge: "Per-App Logic",
  },
  {
    icon: Sparkles,
    title: "6. Precision Raw Input + Universal Fallback",
    body: "Reads native Windows Precision Touchpad HID coordinates (Usage Page 0x0D / 0x05) for responsive zone tracking, with automatic Universal fallback on older touchpads.",
    badge: "Raw Input HID",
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
      "Immediately after checkout confirmation, your signed offline license key (starting with TP1...) is delivered by email. Open Touchpad Pilot from the Windows system tray, go to Licence & Trial, paste the key, and click Activate.",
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
    "#pricing";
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

      {/* SECTION 2: Hero Section (Split 5/7 Grid) */}
      <section className={styles.heroSection}>
        <div className={styles.tpContainerWide}>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={`${styles.platformPill} ${styles.tabular}`}>
                Windows 10 (1809+) &amp; Windows 11 &bull; v
                {TOUCHPAD_PILOT_CONFIG.version}
              </span>

              <h1 className={styles.heroTitle}>
                Control brightness, volume, and media right from your touchpad
                edges.
              </h1>

              <p className={styles.heroSub}>
                Touchpad Pilot turns your Windows laptop touchpad into a fast
                control deck. Slide the edges, tap corners to mute your mic or
                grab a screenshot, and trigger per-app shortcuts—while the
                center keeps normal pointing and two-finger scrolling untouched.
              </p>

              <div className={styles.heroActions}>
                <a
                  href={TOUCHPAD_PILOT_CONFIG.installerUrl}
                  download
                  className={`${styles.btnPrimary} ${styles.btnLarge} ${styles.heroActionBtn}`}
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Download Free Trial</span>
                </a>

                <a
                  href="#pricing"
                  className={`${styles.btnSecondary} ${styles.btnLarge} ${styles.heroActionBtn}`}
                >
                  <span className={styles.tabular}>Buy Pro — $12/year</span>
                </a>
              </div>

              <p className={`${styles.heroSpecs} ${styles.tabular}`}>
                {TOUCHPAD_PILOT_CONFIG.installerSize} clean installer &bull;
                64-bit Windows &bull; No admin rights required
              </p>

              <ul className={styles.trustGrid}>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>14-day full free trial (no card)</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>Offline license key activation</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>Zero cursor interference</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>14-day money-back guarantee</span>
                </li>
              </ul>
            </div>

            <div>
              <TouchpadSimulator />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 4-Item Value Strip */}
      <section className={styles.valueStripBand} aria-label="Key Highlights">
        <div className={styles.tpContainer}>
          <div className={styles.valueStripGrid}>
            <div className={styles.valueStripItem}>
              <span className={styles.valueStripIcon} aria-hidden="true">
                <Sliders size={15} />
              </span>
              <div>
                <strong>Always-On Edge Sliders</strong>
                <span>Left edge brightness, right volume, bottom seek</span>
              </div>
            </div>
            <div className={styles.valueStripItem}>
              <span className={styles.valueStripIcon} aria-hidden="true">
                <MousePointerClick size={15} />
              </span>
              <div>
                <strong>Center Stays Untouched</strong>
                <span>Normal cursor control and 2-finger scroll stay native</span>
              </div>
            </div>
            <div className={styles.valueStripItem}>
              <span className={styles.valueStripIcon} aria-hidden="true">
                <Volume2 size={15} />
              </span>
              <div>
                <strong>Auto-Hide Floating HUD</strong>
                <span>Appears while sliding, vanishes when released</span>
              </div>
            </div>
            <div className={styles.valueStripItem}>
              <span className={styles.valueStripIcon} aria-hidden="true">
                <ShieldCheck size={15} />
              </span>
              <div>
                <strong>Local &amp; Offline-Licensed</strong>
                <span>No keylogging, no tracking, instant TP1... key</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Problem vs. Solution Comparison */}
      <section className={styles.bandWhite}>
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Stop hunting for Fn keys and tiny system-tray sliders
            </h2>
            <p className={styles.sectionLead}>
              Built for one-handed speed while browsing, watching video, or
              switching between calls and full-screen work.
            </p>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.compareCardMuted}>
              <div className={styles.compareCardHeader}>
                <h3>Default Windows touchpad</h3>
              </div>
              <ul className={styles.compareList}>
                <li>
                  <span className={styles.xCircleIcon} aria-hidden="true">
                    <X size={12} />
                  </span>
                  <span>Reaching for small Fn combinations in dark rooms</span>
                </li>
                <li>
                  <span className={styles.xCircleIcon} aria-hidden="true">
                    <X size={12} />
                  </span>
                  <span>Clicking into the taskbar tray just to adjust speaker volume</span>
                </li>
                <li>
                  <span className={styles.xCircleIcon} aria-hidden="true">
                    <X size={12} />
                  </span>
                  <span>Tabbing back to Zoom, Teams, or Discord to mute your microphone</span>
                </li>
                <li>
                  <span className={styles.xCircleIcon} aria-hidden="true">
                    <X size={12} />
                  </span>
                  <span>Fiddling with tiny player progress bars during video playback</span>
                </li>
              </ul>
            </div>

            <div className={styles.compareCardFix}>
              <div className={styles.compareCardHeader}>
                <h3>Touchpad Pilot</h3>
                <span className={styles.fixBadge}>Built-in Fix</span>
              </div>
              <ul className={styles.compareList}>
                <li>
                  <span className={styles.checkCircleIcon} aria-hidden="true">
                    <Check size={12} />
                  </span>
                  <span>Glide up or down the left or right edge without leaving the touchpad</span>
                </li>
                <li>
                  <span className={styles.checkCircleIcon} aria-hidden="true">
                    <Check size={12} />
                  </span>
                  <span>Tap the top-right corner anytime for instant microphone mute</span>
                </li>
                <li>
                  <span className={styles.checkCircleIcon} aria-hidden="true">
                    <Check size={12} />
                  </span>
                  <span>Slide the bottom strip to scrub YouTube, browsers, and media players</span>
                </li>
                <li>
                  <span className={styles.checkCircleIcon} aria-hidden="true">
                    <Check size={12} />
                  </span>
                  <span>Auto-swaps top shortcut profiles per focused Windows application</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Inside the Native Windows App (4 Real Screenshots) */}
      <section id="screenshots" className={styles.bandAlt}>
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Inside the native Windows app</h2>
            <p className={styles.sectionLead}>
              Configure HUD appearance, tune zone widths, customize every corner
              and top strip button, and assign per-app shortcut profiles.
            </p>
          </div>
          <TouchpadPilotScreenshots />
        </div>
      </section>

      {/* SECTION 6: Features Grid */}
      <section id="features" className={styles.bandWhite}>
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              Built for fast hardware control without getting in your way
            </h2>
            <p className={styles.sectionLead}>
              Powered by native Windows Precision Touchpad Raw Input so ordinary
              pointer movement and multi-finger scrolling remain untouched.
            </p>
          </div>

          <div className={styles.featureGrid}>
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className={styles.featureCard}>
                  <div className={styles.featureHeaderRow}>
                    <div className={styles.featureIcon}>
                      <Icon size={17} aria-hidden="true" />
                    </div>
                    <span className={styles.featureBadge}>{feat.badge}</span>
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.body}</p>
                </article>
              );
            })}
          </div>

          <div className={styles.featureBannerCard}>
            <div className={styles.featureBannerLeft}>
              <div className={styles.featureIcon}>
                <FileArchive size={17} aria-hidden="true" />
              </div>
              <div>
                <h3>7. Built-In Updater &amp; 1-Click Bug Report</h3>
                <p>
                  Verifies SHA-256 release manifests before updating, and exports a
                  sanitized local diagnostic .zip (license keys excluded) ready for{" "}
                  {TOUCHPAD_PILOT_CONFIG.supportEmail}.
                </p>
              </div>
            </div>
            <a href="/touchpadpilot/version.json" className={styles.inlineActionLink}>
              View version.json &rarr;
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 7: Download Section */}
      <section id="downloads" className={styles.bandAlt}>
        <div className={styles.tpContainer}>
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
              <span className={styles.downloadTag}>Recommended</span>
              <h3>Touchpad Pilot Installer (Inno Setup)</h3>
              <p className={styles.downloadDesc}>
                Full self-contained offline installer (
                <span className={styles.tabular}>
                  {TOUCHPAD_PILOT_CONFIG.installerSize}
                </span>
                ) with Start Menu shortcut, optional Launch at Sign-In toggle, and
                a clean Windows uninstaller.
              </p>
              <a
                href={TOUCHPAD_PILOT_CONFIG.installerUrl}
                download
                className={`${styles.btnPrimary} ${styles.btnLarge}`}
              >
                <Download size={17} aria-hidden="true" />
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
                  <div className={`${styles.checksumCodeWrap} ${styles.checksumCodeRow}`}>
                    <div>
                      <strong>SHA-256:</strong>{" "}
                      <code>{TOUCHPAD_PILOT_CONFIG.installerSha256}</code>
                    </div>
                    <CopyHashButton value={TOUCHPAD_PILOT_CONFIG.installerSha256} />
                  </div>
                </div>
              </details>
            </div>

            <div className={styles.downloadCardSecondary}>
              <span className={styles.downloadAltTag}>Fast Bootstrapper</span>
              <h3>Touchpad Pilot Web Installer</h3>
              <p className={styles.downloadDesc}>
                Tiny online bootstrapper (
                <span className={styles.tabular}>
                  {TOUCHPAD_PILOT_CONFIG.webInstallerSize}
                </span>
                ) that automatically downloads the verified{" "}
                <span className={styles.tabular}>
                  v{TOUCHPAD_PILOT_CONFIG.version}
                </span>{" "}
                package and starts setup cleanly.
              </p>
              <a
                href={TOUCHPAD_PILOT_CONFIG.webInstallerUrl}
                download
                className={`${styles.btnSecondary} ${styles.btnLarge}`}
              >
                <Download size={17} aria-hidden="true" />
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
                  <div className={`${styles.checksumCodeWrap} ${styles.checksumCodeRow}`}>
                    <div>
                      <strong>SHA-256:</strong>{" "}
                      <code>{TOUCHPAD_PILOT_CONFIG.webInstallerSha256}</code>
                    </div>
                    <CopyHashButton value={TOUCHPAD_PILOT_CONFIG.webInstallerSha256} />
                  </div>
                  <div style={{ marginTop: "0.35rem" }}>
                    <a
                      href="/touchpadpilot/version.json"
                      className={styles.inlineActionLink}
                    >
                      View Auto-Updater Manifest (version.json)
                    </a>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: 3-Step Timeline */}
      <section id="how-it-works" className={styles.bandWhite}>
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>From download to Pro in 3 simple steps</h2>
            <p className={styles.sectionLead}>
              Try every feature on your own laptop for 14 days before purchasing.
            </p>
          </div>

          <div className={styles.stepsWrap}>
            <div className={styles.stepsLine} aria-hidden="true" />
            <div className={styles.stepsGrid}>
              <div className={styles.stepItem}>
                <span className={`${styles.stepNum} ${styles.tabular}`}>01</span>
                <h3>Install &amp; try free for 14 days</h3>
                <p>
                  Run Touchpad Pilot on Windows 10 or 11. Full sliders, corner
                  buttons, and app profiles unlock immediately with no card required.
                </p>
              </div>
              <div className={styles.stepItem}>
                <span className={`${styles.stepNum} ${styles.tabular}`}>02</span>
                <h3>Purchase annual Pro license ($12/yr)</h3>
                <p>
                  Complete secure checkout via our Merchant of Record. Local
                  taxes/VAT are shown clearly, and your signed <code>TP1...</code>{" "}
                  key arrives by email.
                </p>
              </div>
              <div className={styles.stepItem}>
                <span className={`${styles.stepNum} ${styles.tabular}`}>03</span>
                <h3>Activate offline in one click</h3>
                <p>
                  Open Touchpad Pilot from your system tray, go to{" "}
                  <strong>Licence &amp; Trial</strong>, paste your key, and click{" "}
                  <strong>Activate</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: Simple, Transparent Pricing */}
      <section id="pricing" className={styles.bandAlt}>
        <div id="buy" className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Simple, transparent pricing</h2>
            <p className={styles.sectionLead}>
              No hidden upsells, no dark patterns, and a full 14-day trial before
              purchase.
            </p>
          </div>

          <div className={styles.pricingGrid}>
            {/* Free Trial Card */}
            <div className={styles.pricingCard}>
              <span className={styles.downloadAltTag}>Evaluate First</span>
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
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>All Always-On Edge Sliders &amp; Overlay Deck</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>4 Edge Buttons + 5 Top Overlay Action Pills</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>Per-App Profiles &amp; Fullscreen Game Auto-Pause</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>Windows 10/11 Precision Engine + Universal Fallback</span>
                </li>
              </ul>

              <a
                href={TOUCHPAD_PILOT_CONFIG.installerUrl}
                download
                className={`${styles.btnSecondary} ${styles.btnLarge}`}
                style={{ width: "100%", marginTop: "auto" }}
              >
                <Download size={17} aria-hidden="true" />
                <span>Start Free Trial Now</span>
              </a>
            </div>

            {/* Pro Card */}
            <div className={styles.pricingCardFeatured}>
              <span className={styles.downloadTag}>Recommended</span>
              <h3 className={styles.pricingTitle}>Touchpad Pilot Pro</h3>
              <div className={`${styles.priceRow} ${styles.tabular}`}>
                <span className={styles.priceAmount}>$12</span>
                <span className={styles.pricePeriod}>USD / year</span>
              </div>
              <p className={styles.pricingSubnote}>
                Billed annually at <strong>$12 USD/year per device</strong>.
                Applicable local taxes/VAT calculated transparently at checkout.
              </p>

              <ul className={styles.checkList}>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>1 active Windows 10/11 PC license</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>Instant email delivery of offline TP1... key</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  <span>All v0.x updates and bug fixes included</span>
                </li>
                <li>
                  <Check size={16} className={styles.checkIcon} aria-hidden="true" />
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
            </div>
          </div>

          <div className={styles.merchantMetaCard}>
            <div>
              Merchant of Record billing &amp; invoicing handled by Dodo Payments /
              Paddle. Applicable local taxes/VAT are calculated automatically at
              checkout.
            </div>
            <div className={styles.pricingLegalLinks}>
              <Link href="/touchpadpilot/terms">Terms of Service</Link>
              <span>&middot;</span>
              <Link href="/touchpadpilot/privacy">Privacy Policy</Link>
              <span>&middot;</span>
              <Link href="/touchpadpilot/refund-policy">14-Day Refund Policy</Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: FAQ Accordion */}
      <section id="faq" className={styles.bandWhite}>
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Frequently asked questions</h2>
            <p className={styles.sectionLead}>
              Answers about compatibility, offline licensing, refunds, and daily
              use.
            </p>
          </div>

          <div className={styles.faqList}>
            {FAQS.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary>
                  <span>{item.question}</span>
                  <ChevronDown size={17} className={styles.faqChevron} aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11: Final Soft-Blue CTA Banner */}
      <section className={styles.bandWhite} style={{ paddingTop: 0 }}>
        <div className={styles.tpContainer}>
          <div className={styles.finalCtaBox}>
            <h2>Try Touchpad Pilot on your laptop right now</h2>
            <p>
              Start your 14-day full-featured free trial with no credit card
              required, backed by a 14-day money-back guarantee.
            </p>
            <div className={styles.finalCtaActions}>
              <a
                href={TOUCHPAD_PILOT_CONFIG.installerUrl}
                download
                className={`${styles.btnPrimary} ${styles.btnLarge}`}
              >
                <Download size={17} aria-hidden="true" />
                <span>Download Free Trial</span>
              </a>
              <a href="#pricing" className={`${styles.btnSecondary} ${styles.btnLarge}`}>
                <span className={styles.tabular}>Buy Pro — $12/year</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

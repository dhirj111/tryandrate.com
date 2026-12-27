import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  Download,
  Gamepad2,
  Grid,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import { TouchpadMapInteractive } from "@/components/TouchpadMapInteractive";
import {
  TouchpadPilotFooter,
  TouchpadPilotTopBar,
} from "@/components/TouchpadPilotChrome";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/site-url";
import styles from "./touchpad-pilot.module.css";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    alternates: { canonical: `${siteUrl}/touchpad-pilot` },
  };
}

const FAQS = [
  {
    q: "Do I need to press any key before sliding edges?",
    a: "No — Always-On Edge Controls work immediately after install, and you can toggle any feature on/off in Settings.",
  },
  {
    q: "Will this break normal mouse movement or 2-finger scrolling?",
    a: "No — center mousing and multi-finger scrolling remain completely normal.",
  },
  {
    q: "Does it require administrator privileges?",
    a: "No. (Note: per Windows security rules, low-level hooks pause while an elevated Administrator window is focused.)",
  },
  {
    q: "How does the 14-day trial and refund work?",
    a: "You get 14 days free before buying, plus a 14-day money-back guarantee on your purchase.",
  },
];

export default function TouchpadPilotPage() {
  return (
    <div className={styles.tpShell}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Touchpad Pilot",
            operatingSystem: "Windows 10 (1809+), Windows 11 (64-bit)",
            applicationCategory: "UtilitiesApplication",
            offers: {
              "@type": "Offer",
              price: "12.00",
              priceCurrency: "USD",
            },
            description:
              "Master your Windows laptop touchpad — Brightness, Volume, Video Seek, Mic Mute & Quick Actions right from the edges of your touchpad.",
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

      <TouchpadPilotTopBar />

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.tpContainer}>
          <div className={styles.platformPill}>
            <span className={styles.liveDot} aria-hidden="true" />
            <span>
              Windows 10 (1809+) &amp; Windows 11 (64-bit, .NET Framework 4.8) &middot; No Admin Rights Required
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            Turn Your Laptop Touchpad Into a Precision Control Surface
          </h1>

          <p className={styles.heroSub}>
            Master your Windows laptop touchpad with Always-On Edge Brightness,
            Volume, Video Seek, Mic Mute, and 4 Customizable Edge Corner Buttons
            right from the edges of your touchpad.
          </p>

          <div className={styles.ctaRow}>
            <a href={TOUCHPAD_PILOT_CONFIG.installerUrl} className={styles.btnPrimary}>
              <Download size={18} aria-hidden="true" />
              <span>Download 14-Day Free Trial</span>
            </a>
            <a
              href={TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl || "#pricing"}
              target={TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl ? "_blank" : undefined}
              rel={TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl ? "noopener noreferrer" : undefined}
              className={styles.btnSecondary}
            >
              <span>Buy Pro &mdash; $12/year</span>
            </a>
          </div>

          <div className={styles.trustStrip}>
            <span className={styles.trustItem}>
              <Check size={15} color="#34D399" aria-hidden="true" />
              14-Day Free Trial
            </span>
            <span className={styles.trustItem}>
              <Check size={15} color="#34D399" aria-hidden="true" />
              No Card Required
            </span>
            <span className={styles.trustItem}>
              <Check size={15} color="#34D399" aria-hidden="true" />
              Windows 10 &amp; 11
            </span>
            <span className={styles.trustItem}>
              <Check size={15} color="#34D399" aria-hidden="true" />
              14-Day Money-Back Guarantee
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Touchpad Map */}
      <section className={styles.section} aria-labelledby="touchpad-map-heading">
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 id="touchpad-map-heading" className={styles.sectionTitle}>
              Every Edge Has a Purpose. The Center Stays Yours.
            </h2>
            <p className={styles.sectionSub}>
              Click or hover any zone on the touchpad below to inspect how Touchpad
              Pilot maps edges and corners without interfering with cursor movement.
            </p>
          </div>
          <TouchpadMapInteractive />
        </div>
      </section>

      {/* Feature Grid (6 Cards) */}
      <section id="features" className={styles.section} aria-labelledby="features-heading">
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 id="features-heading" className={styles.sectionTitle}>
              Built for Fast Everyday Control on Windows Laptops
            </h2>
            <p className={styles.sectionSub}>
              Practical edge gestures, instant visual feedback, and zero background bloat.
            </p>
          </div>

          <div className={styles.grid3}>
            <article className={styles.panel}>
              <div className={styles.iconBox}>
                <SlidersHorizontal size={20} aria-hidden="true" />
              </div>
              <h3 className={styles.panelTitle}>Always-On Edge Sliders (Zero Setup)</h3>
              <ul className={styles.featureList}>
                <li>
                  <strong>Left Edge Vertical Slide:</strong> Adjusts screen brightness (WMI display brightness).
                </li>
                <li>
                  <strong>Right Edge Vertical Slide:</strong> Adjusts master speaker volume (Windows Core Audio).
                </li>
                <li>
                  <strong>Bottom Strip Horizontal Slide:</strong> Seeks forward/backward in YouTube, browsers, and media players (Windows Media Session + smart arrow fallback).
                </li>
                <li>
                  <strong>Zero interference with mousing:</strong> Center cursor movement stays 100% normal and native 2-finger scrolling stays untouched.
                </li>
              </ul>
            </article>

            <article className={styles.panel}>
              <div className={styles.iconBox}>
                <Grid size={20} aria-hidden="true" />
              </div>
              <h3 className={styles.panelTitle}>4 Customizable Edge Corner Buttons</h3>
              <p className={styles.panelText}>
                Tap any corner anytime: <strong>Top-Left</strong> (Screenshot via Win+PrtScn),{" "}
                <strong>Top-Right</strong> (Mic Mute/Unmute), <strong>Bottom-Left</strong>{" "}
                (Play/Pause), and <strong>Bottom-Right</strong> (Speaker Mute/Unmute).
              </p>
              <p className={styles.panelText} style={{ marginTop: "0.65rem" }}>
                Customize every corner in Settings: Fullscreen, Speed +, Speed -, Show Desktop,
                Task View, Lock PC, custom keyboard shortcuts, launch apps/files, or open URLs.
              </p>
            </article>

            <article className={styles.panel}>
              <div className={styles.iconBox}>
                <Sparkles size={20} aria-hidden="true" />
              </div>
              <h3 className={styles.panelTitle}>Minimal Spatial On-Screen OSD Bars</h3>
              <p className={styles.panelText}>
                Sleek edge-docked Brightness (left), Volume (right), Seek (bottom), and Action (top)
                pills appear only while touching and auto-hide automatically &mdash; nothing stays
                stuck over your screen.
              </p>
            </article>

            <article className={styles.panel}>
              <div className={styles.iconBox}>
                <Layers size={20} aria-hidden="true" />
              </div>
              <h3 className={styles.panelTitle}>Optional Full Control Mode &amp; Multi-Finger Taps</h3>
              <p className={styles.panelText}>
                Double-tap <code>Shift</code> (or your chosen key) for full touchpad control:
              </p>
              <ul className={styles.featureList}>
                <li>
                  <strong>1-finger center tap:</strong> Play / Pause
                </li>
                <li>
                  <strong>2-finger tap:</strong> Speaker Mute / Unmute
                </li>
                <li>
                  <strong>3-finger tap:</strong> Mic Mute / Unmute
                </li>
              </ul>
            </article>

            <article className={styles.panel}>
              <div className={styles.iconBox}>
                <Gamepad2 size={20} aria-hidden="true" />
              </div>
              <h3 className={styles.panelTitle}>Per-App Profiles &amp; Game Auto-Pause</h3>
              <p className={styles.panelText}>
                Automatically swaps corner buttons when switching between apps &mdash; such as a
                Video/Browser preset for Chrome, Edge, and VLC, or a Calls &amp; Meetings preset
                for Zoom, Teams, and Discord.
              </p>
              <p className={styles.panelText} style={{ marginTop: "0.65rem" }}>
                Automatically pauses in full-screen games and user-excluded apps.
              </p>
            </article>

            <article className={styles.panel}>
              <div className={styles.iconBox}>
                <ShieldCheck size={20} aria-hidden="true" />
              </div>
              <h3 className={styles.panelTitle}>Lightweight, Offline &amp; Private</h3>
              <p className={styles.panelText}>
                Runs silently in the Windows system tray from a single standalone installer (~2.5 MB).
                Zero ads, zero tracking, offline RSA-2048 licence verification, and Dark + Light theme
                support.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works (3-Step Flow) */}
      <section id="how-it-works" className={styles.section} aria-labelledby="how-heading">
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 id="how-heading" className={styles.sectionTitle}>
              How It Works
            </h2>
            <p className={styles.sectionSub}>
              Try every feature free for 14 days, then activate offline with a single key.
            </p>
          </div>

          <div className={styles.grid3}>
            <div className={styles.panel}>
              <div style={{ color: "#4F8CFF", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.4rem" }}>
                STEP 1
              </div>
              <h3 className={styles.panelTitle}>Try Free for 14 Days</h3>
              <p className={styles.panelText}>
                Download and install Touchpad Pilot. Full access starts immediately with no credit
                card required.
              </p>
            </div>

            <div className={styles.panel}>
              <div style={{ color: "#4F8CFF", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.4rem" }}>
                STEP 2
              </div>
              <h3 className={styles.panelTitle}>Purchase Pro ($12/year)</h3>
              <p className={styles.panelText}>
                Click <strong>Buy Pro</strong> (secure checkout via Dodo Payments) and receive your{" "}
                <code>TP1...</code> licence key by email.
              </p>
            </div>

            <div className={styles.panel}>
              <div style={{ color: "#4F8CFF", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.4rem" }}>
                STEP 3
              </div>
              <h3 className={styles.panelTitle}>Activate Offline</h3>
              <p className={styles.panelText}>
                Open Touchpad Pilot from the system tray &rarr; <strong>Licence &amp; Trial</strong>{" "}
                &rarr; paste your key &rarr; <strong>Activate Key</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className={styles.section} aria-labelledby="pricing-heading">
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 id="pricing-heading" className={styles.sectionTitle}>
              Simple, Transparent Pricing
            </h2>
            <p className={styles.sectionSub}>
              Start with a 14-day free trial. Upgrade only if you love it.
            </p>
          </div>

          <div className={styles.pricingCard}>
            <div style={{ color: "#4F8CFF", fontWeight: 700, fontSize: "0.85rem" }}>
              TOUCHPAD PILOT PRO
            </div>
            <div className={styles.priceRow}>
              <span className={styles.priceValue}>$12</span>
              <span className={styles.pricePeriod}>/ year</span>
            </div>

            <ul className={styles.checkList}>
              <li>
                <Check size={17} color="#34D399" aria-hidden="true" />
                <span>All Always-On Edge Sliders &amp; 4 Corner Buttons</span>
              </li>
              <li>
                <Check size={17} color="#34D399" aria-hidden="true" />
                <span>Per-App Profiles &amp; Game Auto-Pause</span>
              </li>
              <li>
                <Check size={17} color="#34D399" aria-hidden="true" />
                <span>All Updates Included</span>
              </li>
              <li>
                <Check size={17} color="#34D399" aria-hidden="true" />
                <span>Offline RSA-2048 Key Activation</span>
              </li>
              <li>
                <Check size={17} color="#34D399" aria-hidden="true" />
                <span>14-Day Money-Back Guarantee</span>
              </li>
            </ul>

            <div style={{ display: "grid", gap: "0.75rem" }}>
              <a href={TOUCHPAD_PILOT_CONFIG.installerUrl} className={styles.btnPrimary}>
                <Download size={17} aria-hidden="true" />
                <span>Start 14-Day Free Trial</span>
              </a>
              {TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl ? (
                <a
                  href={TOUCHPAD_PILOT_CONFIG.dodoCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSecondary}
                >
                  <span>Buy Pro Now ($12/yr)</span>
                </a>
              ) : (
                <a
                  href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}?subject=Touchpad%20Pilot%20Pro%20Licence`}
                  className={styles.btnSecondary}
                >
                  <span>Buy Pro ($12/yr) &mdash; Request Checkout Link</span>
                </a>
              )}
              <p
                style={{
                  margin: "0.25rem 0 0",
                  fontSize: "0.8rem",
                  color: "#9AA3B2",
                  textAlign: "center",
                  lineHeight: 1.5,
                }}
              >
                Checkout processed by Dodo Payments (Merchant of Record). By
                purchasing, you agree to our{" "}
                <Link href="/touchpad-pilot/terms" style={{ color: "#4F8CFF" }}>
                  Terms &amp; Conditions
                </Link>
                ,{" "}
                <Link href="/touchpad-pilot/refund-policy" style={{ color: "#4F8CFF" }}>
                  Refund Policy
                </Link>
                , and{" "}
                <Link href="/touchpad-pilot/privacy-policy" style={{ color: "#4F8CFF" }}>
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className={styles.section} aria-labelledby="faq-heading">
        <div className={styles.tpContainer}>
          <div className={styles.sectionHeader}>
            <h2 id="faq-heading" className={styles.sectionTitle}>
              Frequently Asked Questions
            </h2>
          </div>

          <div className={styles.faqList}>
            {FAQS.map((faq) => (
              <div key={faq.q} className={styles.panel}>
                <h3 className={styles.panelTitle}>{faq.q}</h3>
                <p className={styles.panelText}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TouchpadPilotFooter />
    </div>
  );
}

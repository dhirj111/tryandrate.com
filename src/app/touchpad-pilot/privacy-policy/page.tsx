import type { Metadata } from "next";
import Link from "next/link";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import {
  TouchpadPilotFooter,
  TouchpadPilotTopBar,
} from "@/components/TouchpadPilotChrome";
import { getSiteUrl } from "@/lib/site-url";
import styles from "../touchpad-pilot.module.css";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    title: "Privacy Policy",
    description:
      "Touchpad Pilot runs locally and offline on Windows with zero tracking, zero ads, offline RSA-2048 licence verification, and GDPR/CCPA rights.",
    alternates: { canonical: `${siteUrl}/touchpad-pilot/privacy-policy` },
  };
}

export default function TouchpadPilotPrivacyPage() {
  return (
    <div className={styles.tpShell}>
      <TouchpadPilotTopBar />
      <section className={styles.section}>
        <div className={styles.tpContainer} style={{ maxWidth: "760px" }}>
          <p style={{ marginBottom: "1rem", color: "#9AA3B2", fontSize: "0.9rem" }}>
            <Link href="/touchpad-pilot" style={{ color: "#4F8CFF" }}>
              &larr; Back to Touchpad Pilot
            </Link>
          </p>
          <article className={styles.panel}>
            <h1 className={styles.sectionTitle} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot Privacy Policy
            </h1>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              This Privacy Policy explains how <strong>TryAndRate</strong> handles
              information for the Touchpad Pilot Windows application and product
              website (<code>https://tryandrate.com/touchpad-pilot</code>).
            </p>

            <h2 className={styles.panelTitle}>1. Offline Desktop Software (Zero Telemetry)</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot runs locally on your Windows 10 or 11 PC. The desktop
              application contains zero ads, zero analytics SDKs, and zero usage
              tracking. Touchpad gestures, per-app profile switching, and
              RSA-2048 licence verification run entirely offline on your device.
            </p>

            <h2 className={styles.panelTitle}>2. Payments &amp; Licence Delivery (Dodo Payments)</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Purchases of Touchpad Pilot Pro are processed by{" "}
              <strong>Dodo Payments</strong> as our Merchant of Record. Dodo
              Payments collects and processes your payment method, billing
              address, tax details, and email address according to its own
              privacy policy. We receive only the order metadata (such as name,
              email address, order ID, and subscription status) required to issue
              your <code>TP1...</code> licence key and provide support.
            </p>

            <h2 className={styles.panelTitle}>3. Data Retention &amp; Your Rights (GDPR / CCPA)</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              We retain purchase and support correspondence only as long as
              needed to maintain your active licence and meet legal/accounting
              obligations. You may request access to, correction of, or deletion
              of your support/order records at any time.
            </p>

            <h2 className={styles.panelTitle}>4. Contact</h2>
            <p className={styles.panelText}>
              For privacy or data deletion requests, email{" "}
              <a
                href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
                style={{ color: "#4F8CFF" }}
              >
                {TOUCHPAD_PILOT_CONFIG.supportEmail}
              </a>
              .
            </p>
          </article>
        </div>
      </section>
      <TouchpadPilotFooter />
    </div>
  );
}

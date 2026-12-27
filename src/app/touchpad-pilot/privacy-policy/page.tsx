import type { Metadata } from "next";
import Link from "next/link";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import {
  TouchpadPilotFooter,
  TouchpadPilotTopBar,
} from "@/components/TouchpadPilotChrome";
import styles from "../touchpad-pilot.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Touchpad Pilot runs locally and offline on Windows with zero tracking, zero ads, and offline RSA-2048 licence verification.",
};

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
            <h2 className={styles.panelTitle}>1. Offline &amp; Local by Design</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot runs locally on your Windows PC. It contains zero
              ads and zero telemetry or usage tracking. Touchpad gestures, active
              app profile checks, and RSA-2048 licence verification are processed
              entirely offline on your device.
            </p>
            <h2 className={styles.panelTitle}>2. Payments &amp; Licence Delivery</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Purchases of Touchpad Pilot Pro are processed by Dodo Payments.
              Your payment details are handled directly by Dodo Payments; we
              receive only the order details needed to deliver your{" "}
              <code>TP1...</code> licence key and provide customer support.
            </p>
            <h2 className={styles.panelTitle}>3. Support Contact</h2>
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

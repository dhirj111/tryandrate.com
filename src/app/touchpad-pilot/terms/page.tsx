import type { Metadata } from "next";
import Link from "next/link";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import {
  TouchpadPilotFooter,
  TouchpadPilotTopBar,
} from "@/components/TouchpadPilotChrome";
import styles from "../touchpad-pilot.module.css";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for downloading, trialing, and licensing Touchpad Pilot for Windows 10 and Windows 11.",
};

export default function TouchpadPilotTermsPage() {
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
              Touchpad Pilot Terms of Service
            </h1>
            <h2 className={styles.panelTitle}>1. Licence &amp; Trial</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot is provided with a 14-day free trial. Purchasing
              Touchpad Pilot Pro ($12/year) grants a non-exclusive,
              non-transferable licence to activate and use the software on your
              Windows 10 (1809+) or Windows 11 (64-bit) PCs for the active
              subscription term.
            </p>
            <h2 className={styles.panelTitle}>2. Windows Compatibility Notes</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot requires .NET Framework 4.8 and does not require
              administrator privileges. Per Windows security rules, low-level
              input hooks automatically pause while an elevated Administrator
              window is focused.
            </p>
            <h2 className={styles.panelTitle}>3. Refunds &amp; Support</h2>
            <p className={styles.panelText}>
              All Pro purchases are covered by our{" "}
              <Link href="/touchpad-pilot/refund-policy" style={{ color: "#4F8CFF" }}>
                14-Day Money-Back Guarantee
              </Link>
              . For support, contact{" "}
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

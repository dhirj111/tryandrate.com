import type { Metadata } from "next";
import Link from "next/link";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import {
  TouchpadPilotFooter,
  TouchpadPilotTopBar,
} from "@/components/TouchpadPilotChrome";
import styles from "../touchpad-pilot.module.css";

export const metadata: Metadata = {
  title: "Refund Policy (14-Day Money-Back Guarantee)",
  description:
    "Touchpad Pilot offers a 14-day free trial before purchase and a 14-day money-back guarantee on all Pro licence purchases.",
};

export default function TouchpadPilotRefundPolicyPage() {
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
              Refund Policy (14-Day Money-Back Guarantee)
            </h1>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot includes a full 14-day free trial with no credit card
              required so you can test every feature on your Windows 10 or 11
              laptop before buying.
            </p>
            <h2 className={styles.panelTitle}>14-Day Money-Back Guarantee</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              If you purchase Touchpad Pilot Pro ($12/year) via Dodo Payments and
              are not satisfied for any reason within 14 calendar days of your
              purchase date, you are eligible for a full refund.
            </p>
            <h2 className={styles.panelTitle}>How to Request a Refund</h2>
            <p className={styles.panelText}>
              Email{" "}
              <a
                href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
                style={{ color: "#4F8CFF" }}
              >
                {TOUCHPAD_PILOT_CONFIG.supportEmail}
              </a>{" "}
              with your order receipt or purchase email address within 14 days of
              purchase. Refunds are processed back to your original payment method.
            </p>
          </article>
        </div>
      </section>
      <TouchpadPilotFooter />
    </div>
  );
}

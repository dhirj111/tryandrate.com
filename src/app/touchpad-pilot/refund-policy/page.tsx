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
    title: "Refund Policy (14-Day Money-Back Guarantee)",
    description:
      "Touchpad Pilot offers a 14-day free trial before purchase and a 14-day money-back guarantee on all Pro licence purchases via Dodo Payments.",
    alternates: { canonical: `${siteUrl}/touchpad-pilot/refund-policy` },
  };
}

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
              laptop before purchasing a licence.
            </p>

            <h2 className={styles.panelTitle}>1. 14-Day Money-Back Guarantee</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              All purchases of Touchpad Pilot Pro ($12/year USD) are processed by{" "}
              <strong>Dodo Payments</strong> acting as our Merchant of Record. If
              you are not satisfied with Touchpad Pilot for any reason within{" "}
              <strong>14 calendar days</strong> of your initial purchase or
              renewal date, you are eligible for a full refund.
            </p>

            <h2 className={styles.panelTitle}>2. How to Request a Refund</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Send an email to{" "}
              <a
                href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
                style={{ color: "#4F8CFF" }}
              >
                {TOUCHPAD_PILOT_CONFIG.supportEmail}
              </a>{" "}
              within 14 days of purchase with your Dodo Payments order ID or the
              email address used at checkout. Approved refunds are returned to
              your original payment method within 5&ndash;10 business days
              depending on your bank or card issuer.
            </p>

            <h2 className={styles.panelTitle}>3. Cancelling Your Annual Subscription</h2>
            <p className={styles.panelText}>
              You may cancel your Touchpad Pilot Pro annual subscription at any
              time before the next billing date using the subscription management
              link in your Dodo Payments receipt email or by emailing{" "}
              <a
                href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
                style={{ color: "#4F8CFF" }}
              >
                {TOUCHPAD_PILOT_CONFIG.supportEmail}
              </a>
              . Your existing <code>TP1...</code> licence remains active through
              the end of the paid annual period.
            </p>
          </article>
        </div>
      </section>
      <TouchpadPilotFooter />
    </div>
  );
}

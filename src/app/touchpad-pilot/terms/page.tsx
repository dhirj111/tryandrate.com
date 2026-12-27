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
    title: "Terms & Conditions",
    description:
      "Terms and Conditions for downloading, trialing, and licensing Touchpad Pilot for Windows 10 and Windows 11 via Dodo Payments.",
    alternates: { canonical: `${siteUrl}/touchpad-pilot/terms` },
  };
}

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
              Touchpad Pilot Terms &amp; Conditions
            </h1>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              By downloading, installing, or purchasing Touchpad Pilot from{" "}
              <strong>TryAndRate</strong> (<code>https://tryandrate.com/touchpad-pilot</code>),
              you agree to these Terms &amp; Conditions.
            </p>

            <h2 className={styles.panelTitle}>1. Free Trial &amp; Pro Licence Grant</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot includes a 14-day free trial. Purchasing Touchpad
              Pilot Pro ($12/year USD) grants you a non-exclusive,
              non-transferable, revocable licence to activate and use the
              software on your Windows 10 (1809+) or Windows 11 (64-bit) PCs for
              the duration of your active subscription term. You may not resell,
              redistribute, reverse-engineer, or share your <code>TP1...</code>{" "}
              licence key publicly.
            </p>

            <h2 className={styles.panelTitle}>2. Merchant of Record &amp; Billing</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              All checkout, invoicing, sales tax/VAT collection, and payment
              processing are handled by <strong>Dodo Payments</strong> as
              Merchant of Record. Subscriptions renew annually at $12/year USD
              unless cancelled prior to the renewal date.
            </p>

            <h2 className={styles.panelTitle}>3. System Requirements &amp; OS Rules</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot requires Windows 10 (1809+) or Windows 11 (64-bit)
              with .NET Framework 4.8 and does not require administrator
              privileges. Per Windows security rules, low-level input hooks
              automatically pause while an elevated Administrator window is
              focused.
            </p>

            <h2 className={styles.panelTitle}>4. Refunds &amp; Support</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              All Pro purchases are backed by our{" "}
              <Link href="/touchpad-pilot/refund-policy" style={{ color: "#4F8CFF" }}>
                14-Day Money-Back Guarantee
              </Link>
              .
            </p>

            <h2 className={styles.panelTitle}>5. Disclaimer &amp; Limitation of Liability</h2>
            <p className={styles.panelText} style={{ marginBottom: "1rem" }}>
              Touchpad Pilot is provided &ldquo;as is&rdquo; without warranties
              of any kind. To the maximum extent permitted by law, TryAndRate
              shall not be liable for any indirect, incidental, or consequential
              damages arising from use of the software; total liability shall not
              exceed the amount paid for your current annual licence.
            </p>

            <h2 className={styles.panelTitle}>6. Contact</h2>
            <p className={styles.panelText}>
              Questions or support requests:{" "}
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

import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "../touchpadpilot.module.css";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import { getSiteUrl } from "@/lib/site-url";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    title: {
      absolute:
        "Refund Policy (14-Day Money-Back Guarantee) | Touchpad Pilot — TryAndRate",
    },
    description:
      "Touchpad Pilot includes a 14-day full-featured free trial plus a 14-day no-questions-asked money-back guarantee. Email help@tryandrate.com for a prompt full refund.",
    alternates: {
      canonical: `${siteUrl}/touchpadpilot/refund-policy`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function TouchpadPilotRefundPolicyPage() {
  return (
    <div className={styles.tpContainer}>
      <article className={styles.legalPage}>
        <Link href="/touchpadpilot" className={styles.legalBack}>
          &larr; Back to Touchpad Pilot
        </Link>

        <h1>Refund Policy — 14-Day Money-Back Guarantee</h1>
        <p className={styles.legalMeta}>
          Product: <strong>Touchpad Pilot</strong> &middot; Publisher:{" "}
          <strong>TryAndRate</strong> &middot; Support:{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>{" "}
          &middot; Effective Date: December 27, 2026
        </p>

        <h2>1. Try First with Our 14-Day Free Trial</h2>
        <p>
          Every user receives a full-featured <strong>14-day free trial</strong>{" "}
          before purchasing—no credit card required and no feature locks—so you
          can verify touchpad compatibility on your own Windows 10 or Windows 11
          laptop first.
        </p>

        <h2>2. 14-Day Money-Back Guarantee</h2>
        <p>
          If Touchpad Pilot doesn&apos;t work as expected on your Windows laptop
          or you&apos;re not satisfied for any reason, email{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>{" "}
          with your order ID or purchase email within{" "}
          <strong>14 days of purchase</strong> for a full refund — no
          questions asked.
        </p>

        <h2>3. Refund Processing Timeframe</h2>
        <p>
          Approved refunds are issued via our Merchant of Record (Dodo Payments
          or Paddle) and processed back to your original payment method within{" "}
          <strong>5–7 business days</strong> (exact posting time depends on your
          card issuer or bank). Upon refund approval, the corresponding{" "}
          <code>TP1...</code> license is deactivated.
        </p>

        <h2>4. Need Technical Help Before Refunding?</h2>
        <p>
          If a specific app profile or laptop touchpad model behaves
          unexpectedly, you can export a sanitized bug report archive inside
          Touchpad Pilot and send it to{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>
          . Our support team will gladly help or process your refund right away.
        </p>
      </article>
    </div>
  );
}

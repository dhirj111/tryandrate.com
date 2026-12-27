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
      absolute: "Terms of Service & EULA | Touchpad Pilot — TryAndRate",
    },
    description:
      "End-User License Agreement (EULA), annual billing terms ($12 USD/year), 14-day free trial details, and Merchant of Record billing terms for Touchpad Pilot.",
    alternates: {
      canonical: `${siteUrl}/touchpadpilot/terms`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function TouchpadPilotTermsPage() {
  return (
    <div className={styles.tpContainer}>
      <article className={styles.legalPage}>
        <Link href="/touchpadpilot" className={styles.legalBack}>
          &larr; Back to Touchpad Pilot
        </Link>

        <h1>Terms of Service &amp; End-User License Agreement (EULA)</h1>
        <p className={styles.legalMeta}>
          Product: <strong>Touchpad Pilot</strong> &middot; Publisher:{" "}
          <strong>TryAndRate</strong> &middot; Support:{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>{" "}
          &middot; Effective Date: December 27, 2026
        </p>

        <h2>1. Software License Grant</h2>
        <p>
          TryAndRate grants you a non-exclusive, non-transferable, revocable
          license to install and run Touchpad Pilot on Windows 10 or Windows 11
          devices in accordance with your selected tier:
        </p>
        <ul>
          <li>
            <strong>14-Day Free Trial:</strong> Unlocked upon first run for 14
            calendar days with full functionality and no payment details
            required.
          </li>
          <li>
            <strong>Annual Pro License ($12 USD/year):</strong> Authorizes
            activation on <strong>1 active Windows PC per license</strong> for
            personal or commercial productivity use.
          </li>
        </ul>
        <p>
          You may not redistribute, resell, rent, sub-license, decompile, reverse
          engineer, or bypass Touchpad Pilot&apos;s cryptographic offline license
          verification (<code>TP1...</code>).
        </p>

        <h2>2. Pricing, Billing &amp; Merchant of Record</h2>
        <p>
          Touchpad Pilot Pro is billed annually at <strong>$12 USD/year</strong>{" "}
          per device (excluding any applicable local sales tax, VAT, or GST
          calculated automatically at checkout).
        </p>
        <p>
          Payments, tax collection, and buyer invoicing are processed on our
          behalf by our Merchant of Record (Dodo Payments or Paddle). Your bank or
          card statement will display the Merchant of Record descriptor shown at
          checkout.
        </p>
        <p>
          Subscriptions renew annually unless cancelled prior to the renewal
          date via your customer billing receipt link or by emailing{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>{" "}
          before the billing date.
        </p>

        <h2>3. License Key Delivery (Fulfillment)</h2>
        <p>
          Immediately after payment confirmation, your signed offline license
          key (<code>TP1...</code>) is emailed to the address entered at
          checkout. Activate offline inside{" "}
          <em>Touchpad Pilot &rarr; Licensing &amp; Trial &rarr; Activate</em>.
          If your email receipt does not arrive within a few minutes, contact{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>
          .
        </p>

        <h2>4. Refunds</h2>
        <p>
          Purchases are backed by our{" "}
          <Link href="/touchpadpilot/refund-policy">
            14-Day Money-Back Guarantee
          </Link>
          . See the full Refund Policy for step-by-step instructions.
        </p>

        <h2>5. Disclaimer of Warranties &amp; Limitation of Liability</h2>
        <p>
          Touchpad Pilot is provided &ldquo;as is&rdquo; without warranties of
          any kind, express or implied, including fitness for a particular
          purpose or compatibility with every third-party touchpad driver or
          system configuration. Because Windows restricts low-level hooks over
          elevated UAC/Administrator windows for OS security, certain controls
          pause automatically when an elevated window has focus.
        </p>
        <p>
          To the maximum extent permitted by applicable law, TryAndRate&apos;s
          total cumulative liability arising out of or relating to Touchpad
          Pilot shall not exceed the amount actually paid by you for the license
          in the 12 months preceding the claim.
        </p>

        <h2>6. Governing Law &amp; Contact</h2>
        <p>
          These Terms are governed by applicable consumer protection and
          contract laws without regard to conflict-of-law rules. For licensing,
          billing, or legal inquiries, contact{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>
          .
        </p>
      </article>
    </div>
  );
}

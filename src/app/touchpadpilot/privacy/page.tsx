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
      absolute: "Privacy Policy | Touchpad Pilot — TryAndRate",
    },
    description:
      "Touchpad Pilot runs locally on Windows with zero keystroke logging, transparent %AppData% local storage, optional anonymous startup telemetry, and user-initiated bug exports.",
    alternates: {
      canonical: `${siteUrl}/touchpadpilot/privacy`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function TouchpadPilotPrivacyPage() {
  return (
    <div className={styles.tpContainer}>
      <article className={styles.legalPage}>
        <Link href="/touchpadpilot" className={styles.legalBack}>
          &larr; Back to Touchpad Pilot
        </Link>

        <h1>Privacy Policy</h1>
        <p className={styles.legalMeta}>
          Product: <strong>Touchpad Pilot</strong> &middot; Publisher:{" "}
          <strong>TryAndRate</strong> &middot; Support:{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>{" "}
          &middot; Effective Date: December 27, 2026
        </p>

        <h2>1. Local-First Processing &amp; Zero Activity Logging</h2>
        <p>
          Touchpad Pilot runs locally on your Windows 10 or Windows 11 PC.{" "}
          <strong>
            Touchpad Pilot never records keystrokes, screen contents, files,
            clipboard items, audio streams, or personal browsing data.
          </strong>{" "}
          Touchpad HID coordinates and active window process names are inspected
          strictly in volatile memory to trigger your configured gestures and
          app profiles, and are never uploaded or logged to remote servers.
        </p>

        <h2>2. Local Application Storage</h2>
        <p>Touchpad Pilot stores only local settings and licensing state on your device:</p>
        <ul>
          <li>
            <code>%AppData%\TouchpadPlus</code>: stores your personal gesture,
            HUD, shortcut, and per-app profile configuration.
          </li>
          <li>
            <code>%LocalAppData%\TouchpadPlus</code>: stores your local offline
            license activation (<code>TP1...</code>) and 14-day trial timing
            state.
          </li>
        </ul>

        <h2>3. Optional Anonymous Startup Telemetry</h2>
        <p>
          Touchpad Pilot includes an optional startup ping that can be turned
          off at any time under <strong>Settings &rarr; General &amp; HUD</strong>.
          When enabled, it sends a single lightweight payload containing strictly:
        </p>
        <ul>
          <li>
            <code>installId</code> (an anonymous random UUID generated per
            installation)
          </li>
          <li>
            <code>appVersion</code> (e.g., <code>0.1.0</code>)
          </li>
          <li>
            <code>os</code> (Windows version build string)
          </li>
          <li>
            <code>inputMode</code> (<code>Precision</code> or{" "}
            <code>Universal</code>)
          </li>
          <li>
            <code>licenseState</code> (<code>TrialActive</code>,{" "}
            <code>Licensed</code>, or <code>Expired</code>)
          </li>
        </ul>
        <p>
          Zero personally identifiable information (PII), zero hardware
          serials, zero email addresses, and zero cross-app usage histories are
          collected or transmitted.
        </p>

        <h2>4. Auto-Updater Manifest Check</h2>
        <p>
          When checking for application updates, Touchpad Pilot fetches our
          public static release manifest (<code>/touchpadpilot/version.json</code>
          ) containing only the latest version string, download URLs, and SHA-256
          checksums.
        </p>

        <h2>5. User-Initiated Bug Report Export</h2>
        <p>
          If you click <strong>Export Bug Report</strong>, Touchpad Pilot
          creates a local diagnostic <code>.zip</code> archive on your computer
          containing technical logs and configuration diagnostics—with license
          keys explicitly excluded. Nothing is sent automatically unless you
          choose to email that archive to{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>
          .
        </p>

        <h2>6. Payment Processing Data</h2>
        <p>
          Purchases are handled by our Merchant of Record (Dodo Payments or
          Paddle), which collects billing details needed to process payment,
          calculate taxes, and issue receipts. TryAndRate does not store credit
          card numbers.
        </p>

        <h2>7. Data Deletion &amp; Contact</h2>
        <p>
          You may request deletion of an anonymous telemetry{" "}
          <code>installId</code> or support correspondence anytime by emailing{" "}
          <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>
            {TOUCHPAD_PILOT_CONFIG.supportEmail}
          </a>
          .
        </p>
      </article>
    </div>
  );
}

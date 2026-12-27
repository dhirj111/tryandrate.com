import React from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

export function TouchpadPilotTopBar() {
  return (
    <header className={styles.topBar}>
      <div className={`${styles.tpContainer} ${styles.topBarInner}`}>
        <Link href="/touchpadpilot" className={styles.brand}>
          <img
            src="/touchpadpilot/media/logo.png"
            alt="Touchpad Pilot app logo"
            width={34}
            height={34}
            className={styles.brandLogo}
          />
          <span>Touchpad Pilot</span>
        </Link>

        <nav className={styles.topNav} aria-label="Touchpad Pilot navigation">
          <a href="/touchpadpilot#preview">Preview</a>
          <a href="/touchpadpilot#screenshots">App UI</a>
          <a href="/touchpadpilot#features">Features</a>
          <a href="/touchpadpilot#downloads">Download</a>
          <a href="/touchpadpilot#buy">Pricing</a>
          <a href="/touchpadpilot#faq">FAQ</a>
        </nav>

        <a
          href={TOUCHPAD_PILOT_CONFIG.installerUrl}
          download
          className={styles.btnPrimary}
        >
          <Download size={16} aria-hidden="true" />
          <span className={styles.tabular}>
            Download v{TOUCHPAD_PILOT_CONFIG.version}
          </span>
        </a>
      </div>
    </header>
  );
}

export function TouchpadPilotFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.tpFooter}>
      <div className={`${styles.tpContainer} ${styles.tpFooterInner}`}>
        <div className={styles.tpFooterBrand}>
          <img
            src="/touchpadpilot/media/logo.png"
            alt="Touchpad Pilot logo"
            width={28}
            height={28}
            className={styles.footerLogo}
          />
          <div>
            <div>
              <strong style={{ color: "#F2F4F8" }}>Touchpad Pilot</strong> by{" "}
              <Link
                href="/"
                style={{ color: "#F2F4F8", textDecoration: "underline" }}
              >
                TryAndRate
              </Link>{" "}
              &middot;{" "}
              <span>Windows 10 &amp; 11 Precision Touchpad Utility</span>
            </div>
            <div style={{ marginTop: "0.25rem", fontSize: "0.84rem" }}>
              Support:{" "}
              <a
                href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
                style={{ color: "#4F8CFF" }}
              >
                {TOUCHPAD_PILOT_CONFIG.supportEmail}
              </a>{" "}
              &middot; &copy; {year} TryAndRate
            </div>
          </div>
        </div>

        <nav className={styles.tpFooterLinks} aria-label="Touchpad Pilot legal links">
          <Link href="/touchpadpilot/terms">Terms of Service</Link>
          <Link href="/touchpadpilot/privacy">Privacy Policy</Link>
          <Link href="/touchpadpilot/refund-policy">Refund Policy</Link>
          <Link href="/">TryAndRate Home</Link>
        </nav>
      </div>
    </footer>
  );
}

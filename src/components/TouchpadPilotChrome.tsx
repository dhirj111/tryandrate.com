import React from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import styles from "@/app/touchpad-pilot/touchpad-pilot.module.css";

export function TouchpadPilotTopBar() {
  return (
    <header className={styles.topBar}>
      <div className={`${styles.tpContainer} ${styles.topBarInner}`}>
        <Link href="/touchpad-pilot" className={styles.brand}>
          <span className={styles.brandBadge} aria-hidden="true">
            TP
          </span>
          <span>Touchpad Pilot</span>
        </Link>

        <nav className={styles.topNav} aria-label="Touchpad Pilot navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>

        <a href={TOUCHPAD_PILOT_CONFIG.installerUrl} className={styles.btnPrimary}>
          <Download size={16} aria-hidden="true" />
          <span>Download Free Trial</span>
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
        <div>
          <strong style={{ color: "#F2F4F8" }}>Touchpad Pilot</strong> &middot;{" "}
          <span>Windows 10 &amp; 11 Precision Touchpad Utility</span>
          <div style={{ marginTop: "0.25rem", fontSize: "0.84rem" }}>
            Support:{" "}
            <a
              href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
              style={{ color: "#4F8CFF" }}
            >
              {TOUCHPAD_PILOT_CONFIG.supportEmail}
            </a>{" "}
            &middot; &copy; {year} Touchpad Pilot
          </div>
        </div>

        <nav className={styles.tpFooterLinks} aria-label="Touchpad Pilot legal links">
          <Link href="/touchpad-pilot/refund-policy">
            Refund Policy (14-Day Money-Back Guarantee)
          </Link>
          <Link href="/touchpad-pilot/privacy-policy">Privacy Policy</Link>
          <Link href="/touchpad-pilot/terms">Terms &amp; Conditions</Link>
          <Link href="/">TryAndRate</Link>
        </nav>
      </div>
    </footer>
  );
}

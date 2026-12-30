"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { TOUCHPAD_PILOT_CONFIG } from "@/config/touchpad-pilot";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

export function TouchpadPilotTopBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.topBar}>
      <div className={`${styles.tpContainer} ${styles.topBarInner}`}>
        {/* Left: Real App Logo + Brand */}
        <Link href="/touchpadpilot" className={styles.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/touchpadpilot/media/logo.png"
            alt="Touchpad Pilot app logo"
            width={32}
            height={32}
            className={styles.brandLogo}
          />
          <span>Touchpad Pilot</span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav className={styles.topNav} aria-label="Touchpad Pilot navigation">
          <a href="/touchpadpilot#how-it-works">How it works</a>
          <a href="/touchpadpilot#features">Features</a>
          <a href="/touchpadpilot#downloads">Download</a>
          <a href="/touchpadpilot#pricing">Pricing</a>
          <a href="/touchpadpilot#faq">FAQ</a>
        </nav>

        {/* Right: Actions + Mobile Toggle */}
        <div className={styles.topActions}>
          <a href="/touchpadpilot#pricing" className={styles.navSecondaryLink}>
            Buy Pro ($12/yr)
          </a>
          <a
            href={TOUCHPAD_PILOT_CONFIG.installerUrl}
            download
            className={styles.btnPrimary}
          >
            <span className={`${styles.hideMobile} ${styles.tabular}`}>
              Download v{TOUCHPAD_PILOT_CONFIG.version}
            </span>
            <span className={styles.showMobile}>Download</span>
          </a>

          <button
            type="button"
            className={styles.mobileMenuBtn}
            aria-expanded={menuOpen}
            aria-controls="tp-mobile-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="tp-mobile-drawer" className={styles.mobileDrawer}>
          <nav aria-label="Mobile navigation" className={styles.mobileDrawerNav}>
            <a href="/touchpadpilot#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="/touchpadpilot#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>
            <a href="/touchpadpilot#downloads" onClick={() => setMenuOpen(false)}>
              Download
            </a>
            <a href="/touchpadpilot#pricing" onClick={() => setMenuOpen(false)}>
              Pricing
            </a>
            <a href="/touchpadpilot#faq" onClick={() => setMenuOpen(false)}>
              FAQ
            </a>
            <div className={styles.mobileDrawerDivider}>
              <a
                href="/touchpadpilot#pricing"
                className={styles.mobileDrawerCtaLink}
                onClick={() => setMenuOpen(false)}
              >
                Buy Pro ($12/yr)
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export function TouchpadPilotFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.tpFooter}>
      <div className={styles.tpContainer}>
        <div className={styles.tpFooterGrid}>
          <div className={styles.tpFooterBrandCol}>
            <Link href="/touchpadpilot" className={styles.brand}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/touchpadpilot/media/logo.png"
                alt="Touchpad Pilot app logo"
                width={28}
                height={28}
                className={styles.footerLogo}
              />
              <span>Touchpad Pilot by TryAndRate</span>
            </Link>
            <p className={styles.tpFooterDesc}>
              Windows 10 &amp; 11 Precision Touchpad Control Utility by{" "}
              <Link href="/" className={styles.tpFooterInlineLink}>
                TryAndRate
              </Link>
              . Lightweight, local-first, and offline-licensed.
            </p>
            <p className={styles.tpFooterSupport}>
              <a
                href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}
                className={styles.tpFooterAccentLink}
              >
                {TOUCHPAD_PILOT_CONFIG.supportEmail}
              </a>
            </p>
          </div>

          <div className={styles.tpFooterCol}>
            <h3>Product</h3>
            <ul>
              <li>
                <a href="/touchpadpilot#how-it-works">How it works</a>
              </li>
              <li>
                <a href="/touchpadpilot#features">Features</a>
              </li>
              <li>
                <a href="/touchpadpilot#downloads">Download v{TOUCHPAD_PILOT_CONFIG.version}</a>
              </li>
              <li>
                <a href="/touchpadpilot#pricing">Pricing ($12/yr)</a>
              </li>
            </ul>
          </div>

          <div className={styles.tpFooterCol}>
            <h3>Resources</h3>
            <ul>
              <li>
                <a href="/touchpadpilot#screenshots">Windows App UI</a>
              </li>
              <li>
                <a href="/touchpadpilot#faq">FAQ</a>
              </li>
              <li>
                <a href="/touchpadpilot/version.json">Auto-Updater Manifest (version.json)</a>
              </li>
              <li>
                <a href={`mailto:${TOUCHPAD_PILOT_CONFIG.supportEmail}`}>Contact Support</a>
              </li>
            </ul>
          </div>

          <div className={styles.tpFooterCol}>
            <h3>Legal</h3>
            <ul>
              <li>
                <Link href="/touchpadpilot/terms">Terms of Service</Link>
              </li>
              <li>
                <Link href="/touchpadpilot/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/touchpadpilot/refund-policy">14-Day Refund Policy</Link>
              </li>
              <li>
                <Link href="/">TryAndRate Home</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.tpFooterBottom}>
          <span>&copy; {year} TryAndRate. All rights reserved.</span>
          <span>Compatible with Windows 10 (1809+) &amp; Windows 11 (64-bit)</span>
        </div>
      </div>
    </footer>
  );
}

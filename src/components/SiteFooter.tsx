"use client";

import React from "react";
import Link from "next/link";

export function SiteFooter({ year = 2026 }: { year?: number }) {
  const openCookieSettings = () => {
    window.dispatchEvent(new CustomEvent("tryandrate:open-cookie-settings"));
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="wordmark">
              <span className="wordmark-mark" aria-hidden="true">
                TR
              </span>
              <span>
                TryAnd<span className="wordmark-accent">Rate</span>
              </span>
            </Link>
            <p className="muted small" style={{ marginTop: "0.75rem", maxWidth: "36ch" }}>
              Try It. Compare It. Understand It. Independent consumer tools and
              human-written guides for food labels, PC game pricing, and software.
            </p>
            <p className="muted small" style={{ maxWidth: "38ch", marginBottom: 0 }}>
              Food records powered by{" "}
              <a
                href="https://world.openfoodfacts.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Food Facts
              </a>{" "}
              (ODbL). PC game pricing powered by{" "}
              <a
                href="https://www.cheapshark.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                CheapShark
              </a>
              .
            </p>
          </div>

          <div>
            <h3 className="small" style={{ textTransform: "uppercase", letterSpacing: "0.04em", fontSize: "0.78rem" }}>
              Tools &amp; Product
            </h3>
            <ul className="footer-list">
              <li>
                <Link href="/food-ingredients-checker">Food Ingredients Checker</Link>
              </li>
              <li>
                <Link href="/pc-game-finder">PC Game Finder</Link>
              </li>
              <li>
                <Link href="/pc-game-finder/top-deals">Top PC Game Deals</Link>
              </li>
              <li>
                <Link href="/touchpadpilot">Touchpad Pilot (Windows)</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="small" style={{ textTransform: "uppercase", letterSpacing: "0.04em", fontSize: "0.78rem" }}>
              Publication
            </h3>
            <ul className="footer-list">
              <li>
                <Link href="/blog">Editorial Blog</Link>
              </li>
              <li>
                <Link href="/about">About TryAndRate</Link>
              </li>
              <li>
                <Link href="/editorial-policy">Editorial Policy</Link>
              </li>
              <li>
                <Link href="/contact">Contact Us</Link>
              </li>
              <li>
                <Link href="/feed.xml">RSS Feed</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="small" style={{ textTransform: "uppercase", letterSpacing: "0.04em", fontSize: "0.78rem" }}>
              Legal &amp; Privacy
            </h3>
            <ul className="footer-list">
              <li>
                <Link href="/privacy-policy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/cookie-policy">Cookie Policy</Link>
              </li>
              <li>
                <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
              </li>
              <li>
                <Link href="/disclaimer">Disclaimer</Link>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={openCookieSettings}
                >
                  Cookie settings
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} TryAndRate. All rights reserved.</span>
          <span>Prices in USD unless noted. Not medical, dietary, or financial advice.</span>
        </div>
      </div>
    </footer>
  );
}

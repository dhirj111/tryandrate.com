"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";

const CONSENT_STORAGE_KEY = "tr_cookie_consent_v1";

type ConsentState = "granted" | "denied" | null;

interface ConsentAndAnalyticsProps {
  gaEnabled: boolean;
  measurementId?: string;
}

export function ConsentAndAnalytics({
  gaEnabled,
  measurementId,
}: ConsentAndAnalyticsProps) {
  const [consent, setConsent] = useState<ConsentState>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [gaReady, setGaReady] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrl = useRef<string | null>(null);

  const isConfigured = Boolean(gaEnabled && measurementId);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
        if (saved === "granted" || saved === "denied") {
          setConsent(saved);
          setBannerOpen(false);
        } else {
          setBannerOpen(true);
        }
      } catch {
        setBannerOpen(true);
      }
    }, 0);

    const handleOpenSettings = () => setBannerOpen(true);
    window.addEventListener("tryandrate:open-cookie-settings", handleOpenSettings);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(
        "tryandrate:open-cookie-settings",
        handleOpenSettings
      );
    };
  }, []);

  // Initialize Google Consent Mode v2 defaults before gtag loads
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer!.push(args);
      };
    }
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
      wait_for_update: 500,
    });
  }, []);

  // Apply consent update when user chooses
  useEffect(() => {
    if (!consent || typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      analytics_storage: consent,
      ad_storage: consent,
      ad_user_data: consent,
      ad_personalization: consent,
    });
  }, [consent]);

  // Explicit single page_view per App Router navigation (send_page_view: false in config)
  useEffect(() => {
    if (!isConfigured || consent !== "granted" || !gaReady) return;
    if (typeof window.gtag !== "function") return;

    const query = searchParams?.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    if (lastTrackedUrl.current === url) return;
    lastTrackedUrl.current = url;

    window.gtag("event", "page_view", {
      page_path: url,
      page_title: document.title,
    });
  }, [pathname, searchParams, isConfigured, consent, gaReady]);

  const saveConsent = (choice: "granted" | "denied") => {
    setConsent(choice);
    setBannerOpen(false);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      {isConfigured && consent === "granted" && measurementId && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
          strategy="afterInteractive"
          onLoad={() => {
            if (typeof window.gtag === "function") {
              window.gtag("js", new Date());
              window.gtag("config", measurementId, {
                send_page_view: false,
                anonymize_ip: true,
              });
              setGaReady(true);
            }
          }}
        />
      )}

      {bannerOpen && (
        <aside
          className="consent-banner"
          role="dialog"
          aria-label="Cookie and privacy settings"
        >
          <div className="consent-inner">
            <div style={{ maxWidth: "680px" }}>
              <p style={{ marginBottom: "0.25rem", fontWeight: 600 }}>
                Cookie &amp; Privacy Preferences
              </p>
              <p className="muted small" style={{ marginBottom: 0 }}>
                TryAndRate uses essential storage to remember your preferences.
                With your consent, we use privacy-focused analytics to understand
                which tools and guides are most helpful.{" "}
                <a href="/cookie-policy">Read our Cookie Policy</a>.
              </p>
            </div>
            <div className="consent-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => saveConsent("denied")}
              >
                Reject all
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => saveConsent("granted")}
              >
                Accept analytics
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}

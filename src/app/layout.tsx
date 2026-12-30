import React, { Suspense } from "react";
import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MainSiteChrome } from "@/components/MainSiteChrome";
import { ConsentAndAnalytics } from "@/components/ConsentAndAnalytics";
import { getEnv } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateMetadata(): Metadata {
  const env = getEnv();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: "TryAndRate — Try It. Compare It. Understand It.",
      template: "%s | TryAndRate",
    },
    description:
      "Independent consumer tools and plain-language guides for reading food ingredient labels and comparing PC game prices in USD.",
    ...(env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: env.GOOGLE_SITE_VERIFICATION } }
      : {}),
    openGraph: {
      type: "website",
      siteName: "TryAndRate",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const env = getEnv();
  const adsenseActive =
    env.NEXT_PUBLIC_ADSENSE_ENABLED &&
    Boolean(env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID);

  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('tr_theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <MainSiteChrome>
          <Suspense fallback={<header className="site-header" style={{ minHeight: "65px" }} />}>
            <SiteHeader />
          </Suspense>
        </MainSiteChrome>
        <main id="main-content">{children}</main>
        <MainSiteChrome>
          <SiteFooter year={new Date().getFullYear()} />
        </MainSiteChrome>
        <Suspense fallback={null}>
          <ConsentAndAnalytics
            gaEnabled={env.NEXT_PUBLIC_GA_ENABLED}
            measurementId={env.NEXT_PUBLIC_GA_MEASUREMENT_ID}
          />
        </Suspense>
        {adsenseActive && env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
              env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID
            )}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}

import React from "react";
import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { getSiteUrl } from "@/lib/site-url";

interface StaticPageViewProps {
  title: string;
  slug: string;
  description: string;
  overrideHtml?: string;
  badgeText?: string;
  children: React.ReactNode;
}

export function StaticPageView({
  title,
  slug,
  description,
  overrideHtml,
  badgeText = "TryAndRate Documentation",
  children,
}: StaticPageViewProps) {
  const siteUrl = getSiteUrl();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: siteUrl,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: title,
              item: `${siteUrl}/${slug}`,
            },
          ],
        }}
      />

      <section className="page-header-band">
        <div className="container">
          <div className="prose-container">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{title}</span>
            </nav>

            <span className="pill-mono" style={{ marginBottom: "0.75rem" }}>
              {badgeText}
            </span>
            <h1 style={{ marginBottom: "0.5rem" }}>{title}</h1>
            <p className="muted" style={{ fontSize: "1.05rem", marginBottom: 0 }}>
              {description}
            </p>
          </div>
        </div>
      </section>

      <section className="band-white">
        <div className="container">
          <div className="prose-container">
            <article className="card card-accent-top prose" style={{ padding: "2rem" }}>
              {overrideHtml ? (
                <div dangerouslySetInnerHTML={{ __html: overrideHtml }} />
              ) : (
                children
              )}
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

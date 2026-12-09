import React from "react";
import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { getEnv } from "@/lib/env";

interface StaticPageViewProps {
  title: string;
  slug: string;
  description: string;
  overrideHtml?: string;
  children: React.ReactNode;
}

export function StaticPageView({
  title,
  slug,
  description,
  overrideHtml,
  children,
}: StaticPageViewProps) {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;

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
      <div className="container section">
        <div className="prose-container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>

          <article className="card prose">
            <h1>{title}</h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              {description}
            </p>
            {overrideHtml ? (
              <div dangerouslySetInnerHTML={{ __html: overrideHtml }} />
            ) : (
              children
            )}
          </article>
        </div>
      </div>
    </>
  );
}

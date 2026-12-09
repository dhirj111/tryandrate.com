import React from "react";
import Link from "next/link";
import type { PublicArticleSummary } from "@/lib/articles";

interface ArticleCardProps {
  article: PublicArticleSummary;
  priority?: boolean;
}

export function ArticleCard({ article, priority = false }: ArticleCardProps) {
  const dateStr = new Date(article.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {article.featuredImageId && (
        <Link href={`/blog/${article.slug}`} style={{ display: "block" }}>
          <img
            src={`/media/${article.featuredImageId}/medium.webp`}
            srcSet={`/media/${article.featuredImageId}/thumb.webp 400w, /media/${article.featuredImageId}/medium.webp 800w`}
            sizes="(max-width: 768px) 100vw, 400px"
            alt={article.featuredImageAlt || article.title}
            width={800}
            height={450}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            style={{
              width: "100%",
              height: "190px",
              objectFit: "cover",
              borderRadius: "var(--radius-sm)",
            }}
          />
        </Link>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
        <Link
          href={`/category/${article.categorySlug}`}
          className="badge badge-accent"
          style={{ textDecoration: "none" }}
        >
          {article.categoryName}
        </Link>
        <span className="muted small">
          {dateStr} &middot; {article.readingTimeMinutes} min read
        </span>
      </div>
      <h3 style={{ margin: 0, fontSize: "1.15rem" }}>
        <Link
          href={`/blog/${article.slug}`}
          style={{ color: "var(--color-text)", textDecoration: "none" }}
        >
          {article.title}
        </Link>
      </h3>
      {article.excerpt && (
        <p className="muted small" style={{ margin: 0, flexGrow: 1 }}>
          {article.excerpt}
        </p>
      )}
      <div>
        <Link href={`/blog/${article.slug}`} className="small" style={{ fontWeight: 600 }}>
          Read guide &rarr;
        </Link>
      </div>
    </article>
  );
}

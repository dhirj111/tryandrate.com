import React from "react";
import Link from "next/link";
import { getPublicArticlesBySlugs } from "@/lib/articles";

interface RelatedGuidesProps {
  heading: string;
  slugs: string[];
}

/**
 * Renders links ONLY for planned editorial guides that actually exist as
 * currently public articles. Renders nothing if none are published yet,
 * preventing broken internal links or empty headings.
 */
export async function RelatedGuides({ heading, slugs }: RelatedGuidesProps) {
  const articles = await getPublicArticlesBySlugs(slugs);
  if (articles.length === 0) {
    return null;
  }

  return (
    <section aria-label={heading}>
      <h2>{heading}</h2>
      <ul>
        {articles.map((article) => (
          <li key={article.slug}>
            <Link href={`/blog/${article.slug}`}>{article.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

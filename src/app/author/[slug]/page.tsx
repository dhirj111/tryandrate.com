import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getAuthorProfileData, getPublicArticles } from "@/lib/articles";
import { ArticleCard } from "@/components/ArticleCard";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorProfileData(slug);
  const siteUrl = getSiteUrl();
  const configured = Boolean(author?.name?.trim());
  const name = configured ? author!.name : "TryAndRate Editorial";
  return {
    title: `${name} — Author`,
    description:
      author?.bio ||
      `Editorial profile and published consumer reviews by ${name} on TryAndRate.`,
    alternates: { canonical: `${siteUrl}/author/${slug}` },
    ...(!configured ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [author, { articles }] = await Promise.all([
    getAuthorProfileData(slug),
    getPublicArticles({ page: 1, limit: 12, authorSlug: slug }),
  ]);

  const displayName = author?.name || "TryAndRate Editorial";

  return (
    <>
      <section className="page-header-band">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{displayName}</span>
          </nav>

          <div
            className="card card-accent-top"
            style={{
              display: "flex",
              gap: "1.25rem",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {author?.photoMediaId && (
              <img
                src={`/media/${author.photoMediaId}/thumb.webp`}
                alt={displayName}
                width={96}
                height={96}
                style={{
                  borderRadius: "999px",
                  objectFit: "cover",
                  width: "96px",
                  height: "96px",
                }}
              />
            )}
            <div style={{ flex: "1 1 260px" }}>
              <h1 style={{ marginBottom: "0.25rem" }}>{displayName}</h1>
              {author?.role && (
                <p className="small badge badge-accent" style={{ marginBottom: "0.5rem" }}>
                  {author.role}
                </p>
              )}
              <p className="muted" style={{ marginBottom: "0.5rem" }}>
                {author?.bio ||
                  "Author profile details have not been configured in the admin dashboard yet."}
              </p>
              {author?.links && author.links.length > 0 && (
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  {author.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="small"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="band-white">
        <div className="container">
          <h2>Published Articles</h2>
          {articles.length === 0 ? (
            <div className="card">
              <p className="muted" style={{ margin: 0 }}>
                No published articles by this author yet.
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {articles.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

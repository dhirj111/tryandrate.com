import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { requireAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Article } from "@/models/Article";
import { extractTocAndAddIds, sanitizeArticleHtml } from "@/lib/sanitize";

export default async function AdminPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    notFound();
  }

  await connectDB();
  const doc = await Article.findById(id).lean();
  if (!doc) {
    notFound();
  }

  const sanitized = sanitizeArticleHtml(doc.contentHtml);
  const { html } = extractTocAndAddIds(sanitized);

  return (
    <div className="container section">
      <div className="prose-container">
        <div className="alert alert-warning">
          <strong>Admin Preview Mode ({doc.status})</strong> &mdash; This page is
          noindex and visible only to authenticated admins.
        </div>
        <article className="card">
          <h1>{doc.title}</h1>
          {doc.excerpt && <p className="muted">{doc.excerpt}</p>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </div>
    </div>
  );
}

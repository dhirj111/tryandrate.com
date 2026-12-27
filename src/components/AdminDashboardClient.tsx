"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminFetch } from "@/lib/admin-client";
import { TipTapEditor } from "@/components/TipTapEditor";

type TabId =
  | "overview"
  | "articles"
  | "editor"
  | "media"
  | "homepage"
  | "contacts"
  | "author"
  | "touchpadpilot";

interface OverviewData {
  counts: {
    total: number;
    published: number;
    draft: number;
    scheduled: number;
    unreadContacts: number;
    touchpadPilotInstalls: number;
  };
  recentEdits: {
    id: string;
    title: string;
    slug: string;
    status: string;
    updatedAt: string;
  }[];
  storage: {
    usedBytes: number;
    limitBytes: number;
    fileCount: number;
  };
  launchConfig: Record<string, boolean | string>;
}

interface TouchpadPilotStatsData {
  summary: {
    totalInstalls: number;
    activeLast24h: number;
    activeLast7d: number;
    activeLast30d: number;
    newLast7d: number;
  };
  breakdowns: {
    os: { label: string; count: number }[];
    appVersion: { label: string; count: number }[];
    inputMode: { label: string; count: number }[];
    licenseState: { label: string; count: number }[];
  };
  recentInstalls: {
    installId: string;
    appVersion: string;
    os: string;
    inputMode: string;
    licenseState: string;
    firstSeenAt: string;
    lastSeenAt: string;
  }[];
}

function formatWindowsBuildLabel(os: string): string {
  const match = os.match(/10\.0\.(\d+)/);
  if (!match) return os;
  const build = Number(match[1]);
  if (build >= 22000) return `Windows 11 (${os})`;
  if (build >= 10240) return `Windows 10 (${os})`;
  return os;
}

interface ArticleListItem {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "scheduled" | "published";
  categoryName: string;
  categorySlug: string;
  updatedAt: string;
  publishAt: string | null;
}

interface MediaItem {
  id: string;
  originalName: string;
  altText: string;
  caption: string;
  width: number;
  height: number;
  totalBytes: number;
}

interface ContactItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "archived";
  createdAt: string;
}

interface RevisionItem {
  title: string;
  excerpt: string;
  savedAt: string;
  note?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 140);
}

export function AdminDashboardClient({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [articleFilter, setArticleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentHtml, setContentHtml] = useState("<p></p>");
  const [status, setStatus] = useState<"draft" | "scheduled" | "published">("draft");
  const [publishAt, setPublishAt] = useState("");
  const [categoryName, setCategoryName] = useState("Guides");
  const [categorySlug, setCategorySlug] = useState("guides");
  const [tagsText, setTagsText] = useState("");
  const [featuredImageId, setFeaturedImageId] = useState("");
  const [featuredImageAlt, setFeaturedImageAlt] = useState("");
  const [socialImageId, setSocialImageId] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [noindex, setNoindex] = useState(false);
  const [isFeaturedGuide, setIsFeaturedGuide] = useState(false);
  const [featuredOrder, setFeaturedOrder] = useState("");
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [dirty, setDirty] = useState(false);

  // Media state
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // SiteConfig state
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [aboutHeading, setAboutHeading] = useState("");
  const [aboutBody, setAboutBody] = useState("");
  const [homepageSeoTitle, setHomepageSeoTitle] = useState("");
  const [homepageMetaDescription, setHomepageMetaDescription] = useState("");
  const [staticSlug, setStaticSlug] = useState("about");
  const [staticTitle, setStaticTitle] = useState("");
  const [staticHtml, setStaticHtml] = useState("");

  // Contacts state
  const [contacts, setContacts] = useState<ContactItem[]>([]);

  // Author state
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("Editor");
  const [authorBio, setAuthorBio] = useState("");
  const [authorPhotoId, setAuthorPhotoId] = useState("");

  // Touchpad Pilot telemetry state
  const [tpStats, setTpStats] = useState<TouchpadPilotStatsData | null>(null);
  const [tpLoading, setTpLoading] = useState(false);

  const loadOverview = useCallback(async () => {
    const res = await adminFetch("/api/admin/overview");
    if (res.ok) setOverview((await res.json()) as OverviewData);
  }, []);

  const loadTouchpadPilot = useCallback(async () => {
    setTpLoading(true);
    try {
      const res = await adminFetch("/api/admin/touchpadpilot");
      if (res.ok) setTpStats((await res.json()) as TouchpadPilotStatsData);
    } finally {
      setTpLoading(false);
    }
  }, []);

  const loadArticles = useCallback(async () => {
    const qs = new URLSearchParams();
    if (statusFilter) qs.set("status", statusFilter);
    if (articleFilter) qs.set("q", articleFilter);
    const res = await adminFetch(`/api/admin/articles?${qs.toString()}`);
    if (res.ok) {
      const d = (await res.json()) as { articles: ArticleListItem[] };
      setArticles(d.articles);
    }
  }, [statusFilter, articleFilter]);

  const loadMedia = useCallback(async () => {
    const res = await adminFetch("/api/admin/media");
    if (res.ok) {
      const d = (await res.json()) as { media: MediaItem[] };
      setMedia(d.media);
    }
  }, []);

  const loadSiteConfig = useCallback(async () => {
    const res = await adminFetch("/api/admin/site-config");
    if (res.ok) {
      const d = (await res.json()) as {
        config: {
          heroTitle: string;
          heroSubtitle: string;
          aboutHeading: string;
          aboutBody: string;
          homepageSeoTitle: string;
          homepageMetaDescription: string;
        };
      };
      setHeroTitle(d.config.heroTitle);
      setHeroSubtitle(d.config.heroSubtitle);
      setAboutHeading(d.config.aboutHeading);
      setAboutBody(d.config.aboutBody);
      setHomepageSeoTitle(d.config.homepageSeoTitle);
      setHomepageMetaDescription(d.config.homepageMetaDescription);
    }
  }, []);

  const loadContacts = useCallback(async () => {
    const res = await adminFetch("/api/admin/contacts");
    if (res.ok) {
      const d = (await res.json()) as { submissions: ContactItem[] };
      setContacts(d.submissions);
    }
  }, []);

  const loadAuthor = useCallback(async () => {
    const res = await adminFetch("/api/admin/author");
    if (res.ok) {
      const d = (await res.json()) as {
        author: {
          name: string;
          role: string;
          bio: string;
          photoMediaId: string | null;
        };
      };
      setAuthorName(d.author.name || "");
      setAuthorRole(d.author.role || "Editor");
      setAuthorBio(d.author.bio || "");
      setAuthorPhotoId(d.author.photoMediaId || "");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadOverview();
    }, 0);
    return () => clearTimeout(t);
  }, [loadOverview]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (tab === "articles") void loadArticles();
      if (tab === "media") void loadMedia();
      if (tab === "homepage") void loadSiteConfig();
      if (tab === "contacts") void loadContacts();
      if (tab === "author") void loadAuthor();
      if (tab === "touchpadpilot") void loadTouchpadPilot();
    }, 0);
    return () => clearTimeout(t);
  }, [tab, loadArticles, loadMedia, loadSiteConfig, loadContacts, loadAuthor, loadTouchpadPilot]);

  const startNewArticle = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setContentHtml("<p></p>");
    setStatus("draft");
    setPublishAt("");
    setCategoryName("Guides");
    setCategorySlug("guides");
    setTagsText("");
    setFeaturedImageId("");
    setFeaturedImageAlt("");
    setSocialImageId("");
    setSeoTitle("");
    setMetaDescription("");
    setCanonicalUrl("");
    setFocusKeyword("");
    setNoindex(false);
    setIsFeaturedGuide(false);
    setFeaturedOrder("");
    setRevisions([]);
    setDirty(false);
    setTab("editor");
  };

  const openArticleForEdit = async (id: string) => {
    setError("");
    const res = await adminFetch(`/api/admin/articles/${id}`);
    if (!res.ok) {
      setError("Failed to load article.");
      return;
    }
    const { article } = (await res.json()) as {
      article: {
        id: string;
        title: string;
        slug: string;
        excerpt: string;
        contentHtml: string;
        status: "draft" | "scheduled" | "published";
        publishAt: string | null;
        categoryName: string;
        categorySlug: string;
        tags: string[];
        featuredImageId: string | null;
        featuredImageAlt: string;
        socialImageId: string | null;
        seoTitle: string;
        metaDescription: string;
        canonicalUrl: string;
        focusKeyword: string;
        noindex: boolean;
        isFeaturedGuide: boolean;
        featuredOrder: number | null;
        revisions: RevisionItem[];
      };
    };

    setEditingId(article.id);
    setTitle(article.title);
    setSlug(article.slug);
    setExcerpt(article.excerpt || "");
    setContentHtml(article.contentHtml || "<p></p>");
    setStatus(article.status);
    setPublishAt(
      article.publishAt ? new Date(article.publishAt).toISOString().slice(0, 16) : ""
    );
    setCategoryName(article.categoryName || "Guides");
    setCategorySlug(article.categorySlug || "guides");
    setTagsText((article.tags ?? []).join(", "));
    setFeaturedImageId(article.featuredImageId || "");
    setFeaturedImageAlt(article.featuredImageAlt || "");
    setSocialImageId(article.socialImageId || "");
    setSeoTitle(article.seoTitle || "");
    setMetaDescription(article.metaDescription || "");
    setCanonicalUrl(article.canonicalUrl || "");
    setFocusKeyword(article.focusKeyword || "");
    setNoindex(Boolean(article.noindex));
    setIsFeaturedGuide(Boolean(article.isFeaturedGuide));
    setFeaturedOrder(
      article.featuredOrder !== null && article.featuredOrder !== undefined
        ? String(article.featuredOrder)
        : ""
    );
    setRevisions(article.revisions ?? []);
    setDirty(false);
    setTab("editor");
  };

  const saveArticle = useCallback(
    async (overrideStatus?: "draft" | "scheduled" | "published", isAutosave = false) => {
      setError("");
      if (!isAutosave) setNotice("");

      const targetStatus = overrideStatus ?? status;
      const payload = {
        title,
        slug: slug || slugify(title),
        excerpt,
        contentHtml,
        status: targetStatus,
        publishAt: publishAt ? new Date(publishAt).toISOString() : null,
        categoryName,
        categorySlug: categorySlug || slugify(categoryName),
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        featuredImageId: featuredImageId.trim() || null,
        featuredImageAlt: featuredImageAlt.trim(),
        socialImageId: socialImageId.trim() || null,
        seoTitle,
        metaDescription,
        canonicalUrl,
        focusKeyword,
        noindex,
        isFeaturedGuide,
        featuredOrder: featuredOrder ? Number.parseInt(featuredOrder, 10) : null,
        saveRevision: !isAutosave,
      };

      const res = editingId
        ? await adminFetch(`/api/admin/articles/${editingId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await adminFetch("/api/admin/articles", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
        article?: { revisions?: RevisionItem[] };
      };

      if (!res.ok) {
        if (!isAutosave) setError(data.error ?? "Failed to save article.");
        return;
      }

      if (!editingId && data.id) {
        setEditingId(data.id);
      }
      if (data.article?.revisions) {
        setRevisions(data.article.revisions);
      }
      if (overrideStatus) setStatus(overrideStatus);
      setDirty(false);
      setNotice(isAutosave ? "Autosaved." : "Article saved and caches revalidated.");
      void loadOverview();
    },
    [
      editingId,
      title,
      slug,
      excerpt,
      contentHtml,
      status,
      publishAt,
      categoryName,
      categorySlug,
      tagsText,
      featuredImageId,
      featuredImageAlt,
      socialImageId,
      seoTitle,
      metaDescription,
      canonicalUrl,
      focusKeyword,
      noindex,
      isFeaturedGuide,
      featuredOrder,
      loadOverview,
    ]
  );

  // Autosave every 20 seconds when editing an existing article and dirty
  useEffect(() => {
    if (tab !== "editor" || !editingId || !dirty) return;
    const timer = setTimeout(() => {
      void saveArticle(undefined, true);
    }, 20000);
    return () => clearTimeout(timer);
  }, [tab, editingId, dirty, saveArticle]);

  const deleteArticle = async (id: string) => {
    if (!window.confirm("Delete this article permanently?")) return;
    const res = await adminFetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice("Article deleted.");
      void loadArticles();
      void loadOverview();
    }
  };

  const restoreRevision = async (index: number) => {
    if (!editingId) return;
    const res = await adminFetch(`/api/admin/articles/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restoreRevisionIndex: index }),
    });
    if (res.ok) {
      setNotice(`Restored revision #${index + 1}.`);
      await openArticleForEdit(editingId);
    }
  };

  const handleMediaUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setError("");
    setNotice("");

    const fd = new FormData();
    fd.append("file", uploadFile);
    fd.append("altText", uploadAlt);
    fd.append("caption", uploadCaption);

    const res = await adminFetch("/api/admin/media", {
      method: "POST",
      body: fd,
    });
    const d = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(d.error ?? "Upload failed.");
      return;
    }
    setUploadFile(null);
    setUploadAlt("");
    setUploadCaption("");
    setNotice("Image processed to WebP and stored.");
    void loadMedia();
    void loadOverview();
  };

  const handleLogout = async () => {
    await adminFetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="container section">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ marginBottom: "0.2rem" }}>TryAndRate CMS</h1>
          <p className="muted small" style={{ margin: 0 }}>
            Signed in as <strong>{adminEmail}</strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" onClick={startNewArticle}>
            + New Article
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>

      <nav aria-label="Admin sections" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
        {(
          [
            ["overview", "Overview"],
            ["articles", "Articles"],
            ["editor", editingId ? "Edit Article" : "New Article"],
            ["media", "Media Library"],
            ["homepage", "Homepage & Pages"],
            ["contacts", "Contact Inbox"],
            ["author", "Author Profile"],
            ["touchpadpilot", "Touchpad Pilot"],
          ] as [TabId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={tab === id ? "btn btn-primary" : "btn btn-secondary"}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* A. OVERVIEW */}
      {tab === "overview" && overview && (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <div className="grid-3">
            <div className="card">
              <div className="muted small">Published / Total Articles</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800 }}>
                {overview.counts.published} / {overview.counts.total}
              </div>
              <div className="small muted">
                {overview.counts.draft} drafts &middot; {overview.counts.scheduled} scheduled
              </div>
            </div>
            <div className="card">
              <div className="muted small">GridFS Media Usage (M0 512 MB)</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800 }}>
                {(overview.storage.usedBytes / (1024 * 1024)).toFixed(2)} MB
              </div>
              <div className="small muted">
                {overview.storage.fileCount} stored variant files
              </div>
            </div>
            <div className="card">
              <div className="muted small">Unread Contact Messages</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800 }}>
                {overview.counts.unreadContacts}
              </div>
              <button
                type="button"
                className="footer-link-btn small"
                style={{ color: "var(--color-accent)" }}
                onClick={() => setTab("contacts")}
              >
                Open inbox &rarr;
              </button>
            </div>
            <div className="card">
              <div className="muted small">Touchpad Pilot Installs</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800 }}>
                {overview.counts.touchpadPilotInstalls ?? 0}
              </div>
              <button
                type="button"
                className="footer-link-btn small"
                style={{ color: "var(--color-accent)" }}
                onClick={() => setTab("touchpadpilot")}
              >
                View OS &amp; version stats &rarr;
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Launch Configuration Checklist (&ldquo;NEEDS MY INPUT&rdquo;)</h2>
            <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
              {Object.entries(overview.launchConfig).map(([k, v]) => (
                <li key={k} className="small" style={{ marginBottom: "0.25rem" }}>
                  <code>{k}</code>: <strong>{String(v)}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* B. ARTICLES LIST */}
      {tab === "articles" && (
        <div className="card">
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
            <input
              type="text"
              className="input"
              style={{ flex: "1 1 240px" }}
              placeholder="Search title or slug..."
              value={articleFilter}
              onChange={(e) => setArticleFilter(e.target.value)}
            />
            <select
              className="select"
              style={{ width: "160px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
            </select>
            <button type="button" className="btn btn-secondary" onClick={() => void loadArticles()}>
              Filter
            </button>
          </div>

          {articles.length === 0 ? (
            <p className="muted">No articles match your filter.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--color-surface-subtle)" }}>
                    <th style={{ textAlign: "left", padding: "0.5rem", border: "1px solid var(--color-border)" }}>Title</th>
                    <th style={{ textAlign: "left", padding: "0.5rem", border: "1px solid var(--color-border)" }}>Status</th>
                    <th style={{ textAlign: "left", padding: "0.5rem", border: "1px solid var(--color-border)" }}>Category</th>
                    <th style={{ textAlign: "right", padding: "0.5rem", border: "1px solid var(--color-border)" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.map((a) => (
                    <tr key={a.id}>
                      <td style={{ padding: "0.5rem", border: "1px solid var(--color-border)" }}>
                        <strong>{a.title}</strong>
                        <div className="small muted">/{a.slug}</div>
                      </td>
                      <td style={{ padding: "0.5rem", border: "1px solid var(--color-border)" }}>
                        <span className="badge">{a.status}</span>
                      </td>
                      <td style={{ padding: "0.5rem", border: "1px solid var(--color-border)" }}>
                        {a.categoryName}
                      </td>
                      <td style={{ padding: "0.5rem", border: "1px solid var(--color-border)", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem" }}
                            onClick={() => void openArticleForEdit(a.id)}
                          >
                            Edit
                          </button>
                          <Link
                            href={`/admin/preview/${a.id}`}
                            target="_blank"
                            className="btn btn-secondary"
                            style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem" }}
                          >
                            Preview
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem" }}
                            onClick={() => void deleteArticle(a.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* C & D. ARTICLE EDITOR + SEO PANEL */}
      {tab === "editor" && (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <div className="card" style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
              <h2 style={{ margin: 0 }}>{editingId ? "Edit Article" : "New Article"}</h2>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {editingId && (
                  <Link href={`/admin/preview/${editingId}`} target="_blank" className="btn btn-secondary">
                    Preview
                  </Link>
                )}
                <button type="button" className="btn btn-secondary" onClick={() => void saveArticle("draft")}>
                  Save Draft
                </button>
                <button type="button" className="btn btn-primary" onClick={() => void saveArticle("published")}>
                  Publish Now
                </button>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="ed-title">Title (H1)</label>
              <input
                id="ed-title"
                type="text"
                className="input"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                  setDirty(true);
                }}
              />
            </div>

            <div className="grid-2">
              <div>
                <label className="label" htmlFor="ed-slug">Slug</label>
                <input
                  id="ed-slug"
                  type="text"
                  className="input"
                  value={slug}
                  onChange={(e) => {
                    setSlug(slugify(e.target.value));
                    setDirty(true);
                  }}
                />
              </div>
              <div>
                <label className="label" htmlFor="ed-status">Status &amp; Schedule</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <select
                    id="ed-status"
                    className="select"
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value as "draft" | "scheduled" | "published");
                      setDirty(true);
                    }}
                  >
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="published">Published</option>
                  </select>
                  {status === "scheduled" && (
                    <input
                      type="datetime-local"
                      className="input"
                      value={publishAt}
                      onChange={(e) => {
                        setPublishAt(e.target.value);
                        setDirty(true);
                      }}
                    />
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="ed-excerpt">Excerpt</label>
              <textarea
                id="ed-excerpt"
                className="textarea"
                rows={2}
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  setDirty(true);
                }}
              />
            </div>

            <div>
              <label className="label">Body Content (H2–H4, lists, tables, blockquotes, links, images, code)</label>
              <TipTapEditor
                value={contentHtml}
                onChange={(html) => {
                  setContentHtml(html);
                  setDirty(true);
                }}
              />
            </div>
          </div>

          {/* SEO & Metadata Panel */}
          <div className="card" style={{ display: "grid", gap: "1rem" }}>
            <h3>SEO &amp; Publishing Settings</h3>
            <div className="grid-2">
              <div>
                <label className="label">
                  SEO Title ({seoTitle.length}/60 chars)
                </label>
                <input
                  type="text"
                  className="input"
                  value={seoTitle}
                  onChange={(e) => {
                    setSeoTitle(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
              <div>
                <label className="label">Focus Keyword (editorial aid)</label>
                <input
                  type="text"
                  className="input"
                  value={focusKeyword}
                  onChange={(e) => {
                    setFocusKeyword(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
            </div>

            <div>
              <label className="label">
                Meta Description ({metaDescription.length}/160 chars)
              </label>
              <textarea
                className="textarea"
                rows={2}
                value={metaDescription}
                onChange={(e) => {
                  setMetaDescription(e.target.value);
                  setDirty(true);
                }}
              />
            </div>

            <div style={{ padding: "0.75rem", background: "var(--color-surface-subtle)", borderRadius: "var(--radius-sm)" }}>
              <div className="small muted">Google Search Preview</div>
              <div style={{ color: "#1a0dab", fontSize: "1.05rem", fontWeight: 600 }}>
                {seoTitle || title || "Article Title"}
              </div>
              <div className="small" style={{ color: "#006621" }}>
                https://tryandrate.com/blog/{slug || "article-slug"}
              </div>
              <div className="small muted">
                {metaDescription || excerpt || "Meta description preview..."}
              </div>
            </div>

            <div className="grid-3">
              <div>
                <label className="label">Category Name</label>
                <input
                  type="text"
                  className="input"
                  value={categoryName}
                  onChange={(e) => {
                    setCategoryName(e.target.value);
                    setCategorySlug(slugify(e.target.value));
                    setDirty(true);
                  }}
                />
              </div>
              <div>
                <label className="label">Category Slug</label>
                <input
                  type="text"
                  className="input"
                  value={categorySlug}
                  onChange={(e) => {
                    setCategorySlug(slugify(e.target.value));
                    setDirty(true);
                  }}
                />
              </div>
              <div>
                <label className="label">Tags (comma-separated)</label>
                <input
                  type="text"
                  className="input"
                  value={tagsText}
                  onChange={(e) => {
                    setTagsText(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label className="label">Featured Image Media ID</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Paste Media ID from Media Library"
                  value={featuredImageId}
                  onChange={(e) => {
                    setFeaturedImageId(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
              <div>
                <label className="label">Featured Image Alt Text (required if image set)</label>
                <input
                  type="text"
                  className="input"
                  value={featuredImageAlt}
                  onChange={(e) => {
                    setFeaturedImageAlt(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
            </div>

            <div className="grid-3">
              <div>
                <label className="label">Canonical URL Override</label>
                <input
                  type="text"
                  className="input"
                  value={canonicalUrl}
                  onChange={(e) => {
                    setCanonicalUrl(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
              <div>
                <label className="label">Homepage Order (number)</label>
                <input
                  type="number"
                  className="input"
                  value={featuredOrder}
                  onChange={(e) => {
                    setFeaturedOrder(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: "0.4rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <input
                    type="checkbox"
                    checked={isFeaturedGuide}
                    onChange={(e) => {
                      setIsFeaturedGuide(e.target.checked);
                      setDirty(true);
                    }}
                  />
                  Featured Guide
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <input
                    type="checkbox"
                    checked={noindex}
                    onChange={(e) => {
                      setNoindex(e.target.checked);
                      setDirty(true);
                    }}
                  />
                  Noindex this article
                </label>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="button" className="btn btn-primary" onClick={() => void saveArticle()}>
                Save Changes
              </button>
            </div>
          </div>

          {revisions.length > 0 && (
            <div className="card">
              <h3>Revision History ({revisions.length})</h3>
              <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
                {revisions.map((rev, idx) => (
                  <li key={idx} className="small" style={{ marginBottom: "0.4rem" }}>
                    <strong>#{idx + 1}</strong> &mdash; {rev.title} ({new Date(rev.savedAt).toLocaleString()}){" "}
                    {rev.note ? `[${rev.note}]` : ""}{" "}
                    <button
                      type="button"
                      className="footer-link-btn"
                      style={{ color: "var(--color-accent)", textDecoration: "underline" }}
                      onClick={() => void restoreRevision(idx)}
                    >
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* E. MEDIA LIBRARY */}
      {tab === "media" && (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <form onSubmit={handleMediaUpload} className="card" style={{ display: "grid", gap: "0.75rem" }}>
            <h2 style={{ margin: 0 }}>Upload Image (auto-converted to WebP)</h2>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
            />
            <div className="grid-2">
              <input
                type="text"
                className="input"
                placeholder="Alt text"
                value={uploadAlt}
                onChange={(e) => setUploadAlt(e.target.value)}
              />
              <input
                type="text"
                className="input"
                placeholder="Caption (optional)"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
              />
            </div>
            <div>
              <button type="submit" className="btn btn-primary">Upload &amp; Process</button>
            </div>
          </form>

          <div className="grid-3">
            {media.map((m) => (
              <div key={m.id} className="card" style={{ display: "grid", gap: "0.5rem" }}>
                <img
                  src={`/media/${m.id}/thumb.webp`}
                  alt={m.altText || m.originalName}
                  width={400}
                  height={250}
                  style={{ width: "100%", height: "150px", objectFit: "cover", borderRadius: "4px" }}
                />
                <div className="small">
                  <strong>{m.originalName}</strong>
                  <div className="muted">ID: <code>{m.id}</code></div>
                  <div className="muted">
                    {m.width}x{m.height} &middot; {(m.totalBytes / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                    onClick={() => {
                      void navigator.clipboard.writeText(`/media/${m.id}/large.webp`);
                      setNotice(`Copied /media/${m.id}/large.webp`);
                    }}
                  >
                    Copy URL
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                    onClick={async () => {
                      if (!window.confirm("Delete this media item?")) return;
                      await adminFetch(`/api/admin/media/${m.id}`, { method: "DELETE" });
                      void loadMedia();
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* F & G. HOMEPAGE & STATIC PAGES */}
      {tab === "homepage" && (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <div className="card" style={{ display: "grid", gap: "0.75rem" }}>
            <h2>Homepage Copy &amp; SEO</h2>
            <label className="label">Hero Title</label>
            <input className="input" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
            <label className="label">Hero Subtitle</label>
            <textarea className="textarea" rows={2} value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
            <label className="label">About Heading</label>
            <input className="input" value={aboutHeading} onChange={(e) => setAboutHeading(e.target.value)} />
            <label className="label">About Body</label>
            <textarea className="textarea" rows={3} value={aboutBody} onChange={(e) => setAboutBody(e.target.value)} />
            <label className="label">Homepage SEO Title</label>
            <input className="input" value={homepageSeoTitle} onChange={(e) => setHomepageSeoTitle(e.target.value)} />
            <label className="label">Homepage Meta Description</label>
            <textarea className="textarea" rows={2} value={homepageMetaDescription} onChange={(e) => setHomepageMetaDescription(e.target.value)} />
            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  const res = await adminFetch("/api/admin/site-config", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      heroTitle,
                      heroSubtitle,
                      aboutHeading,
                      aboutBody,
                      homepageSeoTitle,
                      homepageMetaDescription,
                    }),
                  });
                  if (res.ok) setNotice("Homepage configuration saved.");
                }}
              >
                Save Homepage Config
              </button>
            </div>
          </div>

          <div className="card" style={{ display: "grid", gap: "0.75rem" }}>
            <h2>Static Page Override</h2>
            <select className="select" value={staticSlug} onChange={(e) => setStaticSlug(e.target.value)}>
              <option value="about">About (/about)</option>
              <option value="editorial-policy">Editorial Policy (/editorial-policy)</option>
              <option value="privacy-policy">Privacy Policy (/privacy-policy)</option>
              <option value="cookie-policy">Cookie Policy (/cookie-policy)</option>
              <option value="terms-and-conditions">Terms (/terms-and-conditions)</option>
              <option value="disclaimer">Disclaimer (/disclaimer)</option>
            </select>
            <input
              className="input"
              placeholder="Page Title"
              value={staticTitle}
              onChange={(e) => setStaticTitle(e.target.value)}
            />
            <textarea
              className="textarea"
              rows={6}
              placeholder="HTML content (H2-H4, p, ul, a, etc.)"
              value={staticHtml}
              onChange={(e) => setStaticHtml(e.target.value)}
            />
            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  const res = await adminFetch("/api/admin/site-config", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      staticPage: {
                        slug: staticSlug,
                        title: staticTitle,
                        contentHtml: staticHtml,
                      },
                    }),
                  });
                  if (res.ok) setNotice(`Updated /${staticSlug}.`);
                  else setError("Fill in both title and HTML content.");
                }}
              >
                Save Static Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* H. CONTACT INBOX */}
      {tab === "contacts" && (
        <div className="card">
          <h2>Contact Submissions ({contacts.length})</h2>
          {contacts.length === 0 ? (
            <p className="muted">No messages received yet.</p>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {contacts.map((c) => (
                <div key={c.id} className="card" style={{ padding: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <strong>{c.subject}</strong> &middot;{" "}
                      <span className="badge">{c.status}</span>
                      <div className="small muted">
                        From {c.name} ({c.email}) &middot; {new Date(c.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                        onClick={async () => {
                          await adminFetch("/api/admin/contacts", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: c.id,
                              status: c.status === "unread" ? "read" : "archived",
                            }),
                          });
                          void loadContacts();
                        }}
                      >
                        {c.status === "unread" ? "Mark Read" : "Archive"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                        onClick={async () => {
                          await adminFetch(`/api/admin/contacts?id=${c.id}`, { method: "DELETE" });
                          void loadContacts();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p style={{ marginTop: "0.5rem", marginBottom: 0 }}>{c.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* I. AUTHOR PROFILE */}
      {tab === "author" && (
        <div className="card" style={{ display: "grid", gap: "0.75rem", maxWidth: "640px" }}>
          <h2>Author Profile</h2>
          <label className="label">Author Name</label>
          <input className="input" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
          <label className="label">Role</label>
          <input className="input" value={authorRole} onChange={(e) => setAuthorRole(e.target.value)} />
          <label className="label">Bio</label>
          <textarea className="textarea" rows={4} value={authorBio} onChange={(e) => setAuthorBio(e.target.value)} />
          <label className="label">Photo Media ID (from Media Library)</label>
          <input className="input" value={authorPhotoId} onChange={(e) => setAuthorPhotoId(e.target.value)} />
          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                const res = await adminFetch("/api/admin/author", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    slug: "editorial",
                    name: authorName,
                    role: authorRole,
                    bio: authorBio,
                    photoMediaId: authorPhotoId.trim() || null,
                    links: [],
                  }),
                });
                if (res.ok) setNotice("Author profile saved.");
              }}
            >
              Save Author Profile
            </button>
          </div>
        </div>
      )}

      {/* J. TOUCHPAD PILOT TELEMETRY */}
      {tab === "touchpadpilot" && (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
            <div>
              <h2 style={{ margin: 0 }}>Touchpad Pilot Telemetry &amp; Installs</h2>
              <p className="muted small" style={{ margin: "0.25rem 0 0" }}>
                Unique installs reported from Windows PCs running Touchpad Pilot (anonymous startup telemetry).
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={tpLoading}
              onClick={() => void loadTouchpadPilot()}
            >
              {tpLoading ? "Refreshing..." : "Refresh Stats"}
            </button>
          </div>

          {!tpStats ? (
            <div className="card">
              <p className="muted">{tpLoading ? "Loading Touchpad Pilot install stats..." : "No telemetry loaded yet."}</p>
            </div>
          ) : (
            <>
              <div className="grid-3">
                <div className="card">
                  <div className="muted small">Total Unique Installs</div>
                  <div style={{ fontSize: "1.85rem", fontWeight: 800 }}>
                    {tpStats.summary.totalInstalls}
                  </div>
                  <div className="small muted">
                    +{tpStats.summary.newLast7d} new in last 7 days
                  </div>
                </div>
                <div className="card">
                  <div className="muted small">Active (24h / 7d)</div>
                  <div style={{ fontSize: "1.85rem", fontWeight: 800 }}>
                    {tpStats.summary.activeLast24h} / {tpStats.summary.activeLast7d}
                  </div>
                  <div className="small muted">
                    {tpStats.summary.activeLast30d} active in last 30 days
                  </div>
                </div>
                <div className="card">
                  <div className="muted small">Touchpad Engine Split</div>
                  <div style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: "0.35rem" }}>
                    {tpStats.breakdowns.inputMode.length === 0
                      ? "No installs yet"
                      : tpStats.breakdowns.inputMode
                          .map((b) => `${b.label}: ${b.count}`)
                          .join(" · ")}
                  </div>
                  <div className="small muted" style={{ marginTop: "0.35rem" }}>
                    Precision vs. Universal fallback
                  </div>
                </div>
              </div>

              <div className="grid-3">
                <div className="card">
                  <h3>Windows / OS Versions</h3>
                  {tpStats.breakdowns.os.length === 0 ? (
                    <p className="muted small">No data yet.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: "1.15rem", display: "grid", gap: "0.35rem" }}>
                      {tpStats.breakdowns.os.map((b) => (
                        <li key={b.label} className="small">
                          <strong>{formatWindowsBuildLabel(b.label)}</strong>: {b.count}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card">
                  <h3>App Versions</h3>
                  {tpStats.breakdowns.appVersion.length === 0 ? (
                    <p className="muted small">No data yet.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: "1.15rem", display: "grid", gap: "0.35rem" }}>
                      {tpStats.breakdowns.appVersion.map((b) => (
                        <li key={b.label} className="small">
                          <code>v{b.label}</code>: <strong>{b.count}</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card">
                  <h3>License States</h3>
                  {tpStats.breakdowns.licenseState.length === 0 ? (
                    <p className="muted small">No data yet.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: "1.15rem", display: "grid", gap: "0.35rem" }}>
                      {tpStats.breakdowns.licenseState.map((b) => (
                        <li key={b.label} className="small">
                          <strong>{b.label}</strong>: {b.count}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="card">
                <h3>Recent Systems ({tpStats.recentInstalls.length})</h3>
                {tpStats.recentInstalls.length === 0 ? (
                  <p className="muted small">
                    No Touchpad Pilot installs recorded yet. Once users install and launch the app with telemetry enabled, they will appear here.
                  </p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                      <thead>
                        <tr style={{ textAlign: "left", borderBottom: "1px solid var(--color-border)" }}>
                          <th style={{ padding: "0.55rem 0.5rem" }}>Install ID</th>
                          <th style={{ padding: "0.55rem 0.5rem" }}>System / Windows</th>
                          <th style={{ padding: "0.55rem 0.5rem" }}>Version</th>
                          <th style={{ padding: "0.55rem 0.5rem" }}>Touchpad Mode</th>
                          <th style={{ padding: "0.55rem 0.5rem" }}>License</th>
                          <th style={{ padding: "0.55rem 0.5rem" }}>First Seen</th>
                          <th style={{ padding: "0.55rem 0.5rem" }}>Last Seen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tpStats.recentInstalls.map((row) => (
                          <tr key={row.installId} style={{ borderBottom: "1px solid var(--color-border)" }}>
                            <td style={{ padding: "0.55rem 0.5rem" }} title={row.installId}>
                              <code>{row.installId.slice(0, 10)}&hellip;</code>
                            </td>
                            <td style={{ padding: "0.55rem 0.5rem" }}>{formatWindowsBuildLabel(row.os)}</td>
                            <td style={{ padding: "0.55rem 0.5rem" }}><code>{row.appVersion}</code></td>
                            <td style={{ padding: "0.55rem 0.5rem" }}>{row.inputMode}</td>
                            <td style={{ padding: "0.55rem 0.5rem" }}>{row.licenseState}</td>
                            <td style={{ padding: "0.55rem 0.5rem" }} className="muted">
                              {new Date(row.firstSeenAt).toLocaleString()}
                            </td>
                            <td style={{ padding: "0.55rem 0.5rem" }} className="muted">
                              {new Date(row.lastSeenAt).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

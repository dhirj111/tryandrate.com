import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ArticleStatus = "draft" | "scheduled" | "published";

export interface IArticleRevision {
  title: string;
  excerpt: string;
  contentHtml: string;
  savedAt: Date;
  note?: string;
}

export interface IArticle extends Document {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  status: ArticleStatus;
  publishAt: Date | null;
  publishedAt: Date | null;
  categoryName: string;
  categorySlug: string;
  tags: string[];
  authorSlug: string;
  featuredImageId: string | null;
  featuredImageAlt: string;
  socialImageId: string | null;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  focusKeyword: string;
  noindex: boolean;
  readingTimeMinutes: number;
  featuredOrder: number | null;
  isFeaturedGuide: boolean;
  revisions: IArticleRevision[];
  createdAt: Date;
  updatedAt: Date;
}

const RevisionSchema = new Schema<IArticleRevision>(
  {
    title: { type: String, required: true },
    excerpt: { type: String, default: "" },
    contentHtml: { type: String, required: true },
    savedAt: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    excerpt: { type: String, default: "", trim: true },
    contentHtml: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "scheduled", "published"],
      default: "draft",
      index: true,
    },
    publishAt: { type: Date, default: null, index: true },
    publishedAt: { type: Date, default: null, index: true },
    categoryName: { type: String, default: "Guides", trim: true },
    categorySlug: { type: String, default: "guides", trim: true, lowercase: true, index: true },
    tags: { type: [String], default: [] },
    authorSlug: { type: String, default: "editorial", trim: true, lowercase: true, index: true },
    featuredImageId: { type: String, default: null },
    featuredImageAlt: { type: String, default: "" },
    socialImageId: { type: String, default: null },
    seoTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    focusKeyword: { type: String, default: "" },
    noindex: { type: Boolean, default: false },
    readingTimeMinutes: { type: Number, default: 1, min: 1 },
    featuredOrder: { type: Number, default: null, index: true },
    isFeaturedGuide: { type: Boolean, default: false, index: true },
    revisions: { type: [RevisionSchema], default: [] },
  },
  { timestamps: true }
);

ArticleSchema.index({ status: 1, publishAt: 1, publishedAt: -1 });
ArticleSchema.index({ title: "text", excerpt: "text", tags: "text" });

export const Article: Model<IArticle> =
  mongoose.models.Article || mongoose.model<IArticle>("Article", ArticleSchema);

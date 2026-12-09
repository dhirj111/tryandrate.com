import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IStaticPageOverride {
  title: string;
  seoTitle: string;
  metaDescription: string;
  contentHtml: string;
  updatedAt: Date;
}

export interface ISiteConfig extends Document {
  key: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutBody: string;
  homepageSeoTitle: string;
  homepageMetaDescription: string;
  featuredArticleSlugs: string[];
  featuredCategories: { name: string; slug: string; description: string }[];
  staticPages: Map<string, IStaticPageOverride>;
  updatedAt: Date;
}

const StaticPageSchema = new Schema<IStaticPageOverride>(
  {
    title: { type: String, required: true },
    seoTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    contentHtml: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const SiteConfigSchema = new Schema<ISiteConfig>(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    heroTitle: {
      type: String,
      default: "Try It. Compare It. Understand It.",
    },
    heroSubtitle: {
      type: String,
      default:
        "An independent blog sharing honest, hands-on reviews of new products, websites, games, and books—plus free consumer tools for checking food labels and comparing PC game prices.",
    },
    aboutHeading: {
      type: String,
      default: "About TryAndRate",
    },
    aboutBody: {
      type: String,
      default:
        "TryAndRate is an independent blog where we try new products, websites, games, and books and share straightforward, experience-based articles. Alongside our editorial posts, we offer free Food Ingredients Checker and PC Game Finder tools to help you compare faster.",
    },
    homepageSeoTitle: {
      type: String,
      default: "TryAndRate — Honest Reviews, Try-Outs & Consumer Guides",
    },
    homepageMetaDescription: {
      type: String,
      default:
        "Read hands-on reviews and guides on new products, websites, games, and books, plus use our free Food Ingredients Checker and PC Game Finder tools.",
    },
    featuredArticleSlugs: { type: [String], default: [] },
    featuredCategories: {
      type: [
        {
          name: { type: String, required: true },
          slug: { type: String, required: true },
          description: { type: String, default: "" },
        },
      ],
      default: [
        {
          name: "Food Labels & Nutrition",
          slug: "food-labels",
          description: "Guides to reading ingredients, E-numbers, allergens, Nutri-Score, and NOVA.",
        },
        {
          name: "PC Game Buying",
          slug: "pc-gaming",
          description: "How to compare store prices, track historical lows, and evaluate deals.",
        },
        {
          name: "Guides",
          slug: "guides",
          description: "Practical consumer explainers and methodology notes.",
        },
      ],
    },
    staticPages: {
      type: Map,
      of: StaticPageSchema,
      default: {},
    },
  },
  { timestamps: true }
);

export const SiteConfig: Model<ISiteConfig> =
  mongoose.models.SiteConfig ||
  mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);

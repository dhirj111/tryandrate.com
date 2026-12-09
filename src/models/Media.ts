import mongoose, { Schema, type Document, type Model } from "mongoose";

export type MediaSizeName = "thumb" | "medium" | "large";

export interface IMediaVariant {
  storageKey: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface IMedia extends Document {
  originalName: string;
  mimeType: string;
  altText: string;
  caption: string;
  width: number;
  height: number;
  driver: "gridfs" | "disk";
  totalBytes: number;
  variants: {
    thumb: IMediaVariant;
    medium: IMediaVariant;
    large: IMediaVariant;
  };
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema = new Schema<IMediaVariant>(
  {
    storageKey: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    sizeBytes: { type: Number, required: true },
  },
  { _id: false }
);

const MediaSchema = new Schema<IMedia>(
  {
    originalName: { type: String, required: true },
    mimeType: { type: String, default: "image/webp" },
    altText: { type: String, default: "" },
    caption: { type: String, default: "" },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    driver: { type: String, enum: ["gridfs", "disk"], required: true },
    totalBytes: { type: Number, required: true },
    variants: {
      thumb: { type: VariantSchema, required: true },
      medium: { type: VariantSchema, required: true },
      large: { type: VariantSchema, required: true },
    },
  },
  { timestamps: true }
);

export const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>("Media", MediaSchema);

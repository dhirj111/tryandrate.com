import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IRedirect extends Document {
  fromSlug: string;
  toSlug: string;
  statusCode: number;
  createdAt: Date;
}

const RedirectSchema = new Schema<IRedirect>(
  {
    fromSlug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    toSlug: { type: String, required: true, lowercase: true, trim: true },
    statusCode: { type: Number, default: 301 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Redirect: Model<IRedirect> =
  mongoose.models.Redirect || mongoose.model<IRedirect>("Redirect", RedirectSchema);

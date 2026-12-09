import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IApiCache extends Document {
  key: string;
  provider: "off" | "cheapshark";
  payload: unknown;
  expiresAt: Date;
  createdAt: Date;
}

const ApiCacheSchema = new Schema<IApiCache>(
  {
    key: { type: String, required: true, unique: true },
    provider: { type: String, enum: ["off", "cheapshark"], required: true },
    payload: { type: Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ApiCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ApiCache: Model<IApiCache> =
  mongoose.models.ApiCache || mongoose.model<IApiCache>("ApiCache", ApiCacheSchema);

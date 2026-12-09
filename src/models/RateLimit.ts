import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IRateLimit extends Document {
  key: string;
  count: number;
  blockedUntil: Date | null;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, required: true, default: 1 },
  blockedUntil: { type: Date, default: null },
  expiresAt: { type: Date, required: true },
});

RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimit: Model<IRateLimit> =
  mongoose.models.RateLimit ||
  mongoose.model<IRateLimit>("RateLimit", RateLimitSchema);

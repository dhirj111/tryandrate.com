import { connectDB } from "./db";
import { ApiCache } from "@/models/ApiCache";

const memoryCache = new Map<string, { payload: unknown; expiresAt: number }>();

/**
 * Looks up a cached third-party API response (Open Food Facts or CheapShark)
 * that hasn't expired yet. Falls back cleanly so upstream calls still work if DB is down.
 */
export async function getApiCache<T>(key: string): Promise<T | null> {
  try {
    await connectDB();
    const doc = await ApiCache.findOne({
      key,
      expiresAt: { $gt: new Date() },
    }).lean();
    if (!doc) return null;
    return doc.payload as T;
  } catch {
    const hit = memoryCache.get(key);
    if (hit && hit.expiresAt > Date.now()) return hit.payload as T;
    return null;
  }
}

/**
 * Saves an API response with a TTL (time-to-live) in seconds.
 * If MongoDB is unavailable, stores briefly in memory (capped at 500 entries) and never throws.
 */
export async function setApiCache<T>(
  key: string,
  provider: "off" | "cheapshark",
  payload: T,
  ttlSeconds: number
): Promise<void> {
  try {
    await connectDB();
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    await ApiCache.findOneAndUpdate(
      { key },
      { $set: { provider, payload, expiresAt } },
      { upsert: true }
    );
  } catch {
    if (memoryCache.size > 500) {
      const oldestKey = memoryCache.keys().next().value;
      if (oldestKey) memoryCache.delete(oldestKey);
    }
    memoryCache.set(key, {
      payload,
      expiresAt: Date.now() + Math.min(ttlSeconds, 600) * 1000,
    });
  }
}

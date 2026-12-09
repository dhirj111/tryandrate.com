import { connectDB } from "./db";
import { ApiCache } from "@/models/ApiCache";

// In-memory fallback used only in local development when MongoDB isn't running.
// In production, MongoDB's TTL index handles expiration across restarts/instances.
const devMemoryCache = new Map<string, { payload: unknown; expiresAt: number }>();

/**
 * Looks up a cached third-party API response (Open Food Facts or CheapShark)
 * that hasn't expired yet. Returns null on a miss or if the DB is unavailable.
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
    if (process.env.NODE_ENV !== "production") {
      const hit = devMemoryCache.get(key);
      if (hit && hit.expiresAt > Date.now()) return hit.payload as T;
    }
    return null;
  }
}

/**
 * Saves an API response with a TTL (time-to-live) in seconds so we don't
 * hammer upstream providers for repeated lookups.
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
    // Keep dev tools working smoothly even without a local MongoDB server.
    if (process.env.NODE_ENV !== "production") {
      devMemoryCache.set(key, {
        payload,
        expiresAt: Date.now() + ttlSeconds * 1000,
      });
    }
  }
}

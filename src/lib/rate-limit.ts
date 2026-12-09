import crypto from "node:crypto";
import { connectDB } from "./db";
import { RateLimit } from "@/models/RateLimit";
import { logger } from "./logger";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

// Hash the raw IP so we never store personal IP addresses directly in MongoDB.
export function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

// Read the client IP from reverse-proxy headers (Voroa / Cloudflare) first.
export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

interface MemoryRateEntry {
  count: number;
  expiresAt: number;
  blockedUntil: number;
}

const memoryRateMap = new Map<string, MemoryRateEntry>();
let lastFallbackWarnAt = 0;
let lastCleanupAt = 0;

function logFallbackWarning(err: unknown) {
  const now = Date.now();
  if (now - lastFallbackWarnAt >= 60_000) {
    lastFallbackWarnAt = now;
    logger.warn("MongoDB rate-limit unavailable; using in-memory fallback", {
      reason: err instanceof Error ? err.message : String(err),
    });
  }
}

function cleanupMemoryMap(nowMs: number) {
  if (nowMs - lastCleanupAt < 60_000) return;
  lastCleanupAt = nowMs;
  for (const [k, v] of memoryRateMap.entries()) {
    if (v.expiresAt <= nowMs && v.blockedUntil <= nowMs) {
      memoryRateMap.delete(k);
    }
  }
}

function checkMemoryRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  lockoutSeconds?: number
): RateLimitResult {
  const nowMs = Date.now();
  cleanupMemoryMap(nowMs);

  const entry = memoryRateMap.get(key);
  if (entry && entry.blockedUntil > nowMs) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.blockedUntil - nowMs) / 1000)),
    };
  }
  if (!entry || entry.expiresAt <= nowMs) {
    memoryRateMap.set(key, {
      count: 1,
      expiresAt: nowMs + windowSeconds * 1000,
      blockedUntil: 0,
    });
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
  }
  entry.count += 1;
  if (entry.count > limit) {
    const lockSec = lockoutSeconds ?? windowSeconds;
    entry.blockedUntil = nowMs + lockSec * 1000;
    return { allowed: false, remaining: 0, retryAfterSeconds: lockSec };
  }
  return { allowed: true, remaining: Math.max(0, limit - entry.count), retryAfterSeconds: 0 };
}

/**
 * MongoDB-backed rate limiter with TTL expiry.
 * Falls back to an in-memory Map with periodic cleanup if MongoDB is unreachable,
 * logging a warning at most once per minute and never throwing.
 */
export async function checkRateLimit(options: {
  namespace: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
  lockoutSeconds?: number;
}): Promise<RateLimitResult> {
  const { namespace, identifier, limit, windowSeconds, lockoutSeconds } = options;
  const key = `${namespace}:${identifier}`;

  try {
    await connectDB();

    const now = new Date();
    const existing = await RateLimit.findOne({ key }).lean();
    if (existing?.blockedUntil && existing.blockedUntil > now) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.blockedUntil.getTime() - now.getTime()) / 1000)
      );
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

    if (!existing || existing.expiresAt <= now) {
      await RateLimit.findOneAndUpdate(
        { key },
        { $set: { count: 1, blockedUntil: null, expiresAt } },
        { upsert: true }
      );
      return {
        allowed: true,
        remaining: Math.max(0, limit - 1),
        retryAfterSeconds: 0,
      };
    }

    const updated = await RateLimit.findOneAndUpdate(
      { key },
      { $inc: { count: 1 } },
      { new: true }
    );

    const count = updated?.count ?? 1;
    if (count > limit) {
      const lockDuration = lockoutSeconds ?? windowSeconds;
      const blockedUntil = new Date(now.getTime() + lockDuration * 1000);
      await RateLimit.updateOne(
        { key },
        { $set: { blockedUntil, expiresAt: blockedUntil } }
      );
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: lockDuration,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds: 0,
    };
  } catch (err) {
    logFallbackWarning(err);
    return checkMemoryRateLimit(key, limit, windowSeconds, lockoutSeconds);
  }
}

export async function clearRateLimit(namespace: string, identifier: string) {
  const key = `${namespace}:${identifier}`;
  memoryRateMap.delete(key);
  try {
    await connectDB();
    await RateLimit.deleteOne({ key });
  } catch {
    // Ignore DB errors on clear
  }
}

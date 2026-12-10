import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getEnv } from "./env";

export const SESSION_COOKIE_NAME = "tr_admin_session";
export const CSRF_COOKIE_NAME = "tr_csrf_token";
// Keep admin sessions short (4 hours) so stolen cookies expire quickly.
const SESSION_TTL_SECONDS = 60 * 60 * 4;

function getSecretKey(): Uint8Array {
  const env = getEnv();
  if (
    env.NODE_ENV === "production" &&
    env.SESSION_SECRET ===
      "dev-insecure-session-secret-change-in-production-32chars"
  ) {
    throw new Error(
      "SESSION_SECRET must be explicitly set to a strong random value in production."
    );
  }
  return new TextEncoder().encode(env.SESSION_SECRET);
}

export interface AdminSessionPayload {
  sub: string;
  role: "admin";
  iat: number;
  exp: number;
}

/**
 * Creates a signed HS256 JWT for the single admin user.
 * Uses `jose` so the same token can be verified in both Edge proxy and Node routes.
 */
export async function signAdminSession(email: string): Promise<string> {
  return new SignJWT({ sub: email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifyAdminSessionToken(
  token: string | undefined
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (payload.role !== "admin" || typeof payload.sub !== "string") {
      return null;
    }
    return payload as unknown as AdminSessionPayload;
  } catch {
    return null;
  }
}

/**
 * Server-side session verification for route handlers and server actions.
 * Always call this directly in admin endpoints; never rely on proxy/middleware alone.
 */
export async function requireAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

/**
 * Constant-time string comparison for email or CSRF token checks.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to keep timing uniform
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies Origin/Host header AND double-submit CSRF token on state-changing admin requests.
 */
export function verifyAdminCsrf(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const headerToken = request.headers.get("x-csrf-token");
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CSRF_COOKIE_NAME}=`));
  const cookieToken = match ? decodeURIComponent(match.split("=")[1] ?? "") : "";

  if (!headerToken || !cookieToken) return false;
  return constantTimeEqual(headerToken, cookieToken);
}

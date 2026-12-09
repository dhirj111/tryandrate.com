import { NextResponse } from "next/server";
import argon2 from "argon2";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import {
  constantTimeEqual,
  CSRF_COOKIE_NAME,
  generateCsrfToken,
  SESSION_COOKIE_NAME,
  signAdminSession,
} from "@/lib/auth";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  hashIp,
} from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const ipHash = hashIp(getClientIp(request.headers));
    const rl = await checkRateLimit({
      namespace: "admin-login",
      identifier: ipHash,
      limit: 5,
      windowSeconds: 900,
      lockoutSeconds: 900,
    });

    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "Too many failed login attempts. Account login is temporarily locked.",
          retryAfterSeconds: rl.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const env = getEnv();
    if (!env.ADMIN_PASSWORD_HASH) {
      logger.error("ADMIN_PASSWORD_HASH is not configured");
      return NextResponse.json(
        { error: "Admin authentication is not configured on this server." },
        { status: 503 }
      );
    }

    const emailMatches = constantTimeEqual(
      parsed.data.email.toLowerCase(),
      env.ADMIN_EMAIL.toLowerCase()
    );
    const passwordMatches = await argon2
      .verify(env.ADMIN_PASSWORD_HASH, parsed.data.password)
      .catch(() => false);

    if (!emailMatches || !passwordMatches) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    await clearRateLimit("admin-login", ipHash);

    const token = await signAdminSession(env.ADMIN_EMAIL);
    const csrfToken = generateCsrfToken();
    const isProd = env.NODE_ENV === "production";

    const res = NextResponse.json({ ok: true, csrfToken });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 4,
    });
    res.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false, // readable by admin client to send X-CSRF-Token header
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 4,
    });

    logger.info("Admin login succeeded", { ipHash });
    return res;
  } catch (err) {
    logger.error("Admin login error", err);
    return NextResponse.json({ error: "Authentication error." }, { status: 500 });
  }
}

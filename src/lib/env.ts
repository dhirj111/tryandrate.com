import { z } from "zod";
import { getSiteUrl } from "./site-url";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const boolFromEnv = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .default("http://localhost:3000")
    .transform((u) => u.replace(/\/+$/, "")),

  MONGODB_URI: z
    .string()
    .min(1, "MONGODB_URI is required")
    .default("mongodb://127.0.0.1:27017/tryandrate"),

  STORAGE_DRIVER: z.enum(["gridfs", "disk"]).default("gridfs"),
  UPLOAD_DIR: z.string().min(1).default("./uploads"),

  ADMIN_EMAIL: z.preprocess(
    emptyToUndefined,
    z.string().email().default("admin@tryandrate.com")
  ),
  ADMIN_PASSWORD_HASH: z.preprocess(
    emptyToUndefined,
    z.string().min(10).optional()
  ),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters")
    .default("dev-insecure-session-secret-change-in-production-32chars"),

  CONTACT_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),

  SMTP_HOST: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PASS: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_FROM: z.preprocess(emptyToUndefined, z.string().optional()),

  NEXT_PUBLIC_GA_ENABLED: boolFromEnv,
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^G-[A-Z0-9]+$/i, "Invalid GA4 Measurement ID")
      .optional()
  ),
  GOOGLE_SITE_VERIFICATION: z.preprocess(
    emptyToUndefined,
    z.string().optional()
  ),

  NEXT_PUBLIC_ADSENSE_ENABLED: boolFromEnv,
  NEXT_PUBLIC_ADSENSE_PUBLISHER_ID: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^ca-pub-\d{10,20}$/, "Invalid AdSense publisher ID")
      .optional()
  ),
  ADSENSE_ADS_TXT: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Validates and returns the server environment configuration.
 * Fails fast in production if critical secrets are missing or invalid.
 */
export function getEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const env = parsed.data;
  // Validate canonical site URL (fails production build if missing, localhost, or non-HTTPS)
  env.NEXT_PUBLIC_SITE_URL = getSiteUrl();

  if (
    env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    if (
      env.SESSION_SECRET ===
      "dev-insecure-session-secret-change-in-production-32chars"
    ) {
      throw new Error(
        "SESSION_SECRET must be explicitly set to a strong random value in production."
      );
    }
  }

  cachedEnv = env;
  return env;
}

/**
 * Returns a safe, non-secret status summary of unset "NEEDS MY INPUT" variables
 * for the Admin launch checklist.
 */
export function getLaunchConfigStatus() {
  const env = getEnv();
  return {
    gaEnabled: env.NEXT_PUBLIC_GA_ENABLED && Boolean(env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
    gaMeasurementIdSet: Boolean(env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
    searchConsoleSet: Boolean(env.GOOGLE_SITE_VERIFICATION),
    contactEmailSet: Boolean(env.CONTACT_EMAIL),
    adminPasswordSet: Boolean(env.ADMIN_PASSWORD_HASH),
    sessionSecretSet:
      env.SESSION_SECRET !==
      "dev-insecure-session-secret-change-in-production-32chars",
    adsenseEnabled:
      env.NEXT_PUBLIC_ADSENSE_ENABLED &&
      Boolean(env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID),
    adsensePublisherIdSet: Boolean(env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID),
    siteUrlIsLocalhost: env.NEXT_PUBLIC_SITE_URL.includes("localhost"),
    storageDriver: env.STORAGE_DRIVER,
  };
}

/**
 * Returns the normalized canonical site URL (no trailing slash).
 * In production builds (`next build`) and production runtime, fails fast if
 * NEXT_PUBLIC_SITE_URL is missing, points to localhost/127.0.0.1, or is not https://.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const isProd = process.env.NODE_ENV === "production";

  if (!raw) {
    if (isProd) {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL is required in production (e.g. https://tryandrate.com). Set it before running `next build`."
      );
    }
    return "http://localhost:3000";
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not a valid URL: "${raw}"`);
  }

  if (isProd) {
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
      throw new Error(
        `NEXT_PUBLIC_SITE_URL cannot be localhost in production ("${raw}"). Set it to your live https:// domain before building.`
      );
    }
    if (parsed.protocol !== "https:") {
      throw new Error(
        `NEXT_PUBLIC_SITE_URL must use https:// in production ("${raw}").`
      );
    }
  }

  return parsed.toString().replace(/\/+$/, "");
}

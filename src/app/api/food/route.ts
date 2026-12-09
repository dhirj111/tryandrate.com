import { NextResponse } from "next/server";
import { z } from "zod";
import { validateBarcode } from "@/lib/barcode";
import { getApiCache, setApiCache } from "@/lib/cache";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { getEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

const OFF_FIELDS = [
  "code",
  "product_name",
  "brands",
  "image_front_url",
  "ingredients_text",
  "ingredients",
  "allergens_tags",
  "traces_tags",
  "additives_tags",
  "nutriments",
  "nutriscore_grade",
  "nova_group",
  "quantity",
  "categories",
].join(",");

const querySchema = z
  .object({
    barcode: z.string().trim().optional(),
    q: z.string().trim().min(2).max(100).optional(),
  })
  .refine((d) => Boolean(d.barcode) || Boolean(d.q), {
    message: "Provide either a barcode or a search query (q).",
  });

// Open Food Facts asks apps to identify themselves with a descriptive User-Agent
// and a contact email or site URL so they can reach out if traffic spikes.
function getUserAgent(): string {
  const env = getEnv();
  const contact = env.CONTACT_EMAIL || env.NEXT_PUBLIC_SITE_URL;
  return `TryAndRate/1.0 (${contact})`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    barcode: searchParams.get("barcode") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid query parameters" },
      { status: 400 }
    );
  }

  const ipHash = hashIp(getClientIp(request.headers));
  const { barcode, q } = parsed.data;

  // Barcode lookup
  if (barcode) {
    const check = validateBarcode(barcode);
    if (!check.valid || !check.normalized) {
      return NextResponse.json(
        { error: check.error ?? "Invalid barcode" },
        { status: 400 }
      );
    }

    const rl = await checkRateLimit({
      namespace: "off-product",
      identifier: ipHash,
      limit: 15,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Please wait a moment before checking another product.",
          retryAfterSeconds: rl.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    const cacheKey = `off:product:${check.normalized}`;
    const cached = await getApiCache<{ found: boolean; product: unknown }>(cacheKey);
    if (cached) {
      return NextResponse.json({ ...cached, cached: true });
    }

    const url = `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(
      check.normalized
    )}?fields=${OFF_FIELDS}`;

    try {
      const upstream = await fetch(url, {
        headers: { "User-Agent": getUserAgent(), Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      });

      if (upstream.status === 429) {
        return NextResponse.json(
          { error: "Open Food Facts is temporarily rate-limiting requests. Please try again shortly." },
          { status: 429 }
        );
      }

      if (upstream.status === 404) {
        const notFoundPayload = { found: false, product: null };
        await setApiCache(cacheKey, "off", notFoundPayload, 3600);
        return NextResponse.json(notFoundPayload, { status: 404 });
      }

      if (!upstream.ok) {
        logger.warn("OFF product upstream error", { status: upstream.status });
        return NextResponse.json(
          { error: "Open Food Facts returned an unexpected error." },
          { status: 502 }
        );
      }

      const data = (await upstream.json()) as {
        status?: string;
        product?: Record<string, unknown>;
      };

      if (!data.product || data.status === "failure") {
        const notFoundPayload = { found: false, product: null };
        await setApiCache(cacheKey, "off", notFoundPayload, 3600);
        return NextResponse.json(notFoundPayload, { status: 404 });
      }

      const payload = {
        found: true,
        barcodeFormat: check.format,
        product: data.product,
      };
      // Cache product lookups for ~24 hours
      await setApiCache(cacheKey, "off", payload, 86400);
      return NextResponse.json({ ...payload, cached: false });
    } catch (err) {
      logger.error("OFF product fetch failed", err);
      return NextResponse.json(
        { error: "Could not reach Open Food Facts. Please try again." },
        { status: 504 }
      );
    }
  }

  // Name search (strictly rate limited to respect OFF's 10 req/min limit)
  if (q) {
    const rl = await checkRateLimit({
      namespace: "off-search",
      identifier: ipHash,
      limit: 8,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "Search rate limit exceeded. Please wait a minute before searching again.",
          retryAfterSeconds: rl.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    const normalizedQ = q.toLowerCase();
    const cacheKey = `off:search:${normalizedQ}`;
    const cached = await getApiCache<{ products: unknown[] }>(cacheKey);
    if (cached) {
      return NextResponse.json({ ...cached, cached: true });
    }

    const headers = { "User-Agent": getUserAgent(), Accept: "application/json" };

    try {
      // 1. Try Open Food Facts Search-a-licious endpoint first (fast & reliable)
      const salUrl = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(
        q
      )}&page_size=10&fields=code,product_name,brands,image_front_small_url,nutriscore_grade,nova_group`;

      const salRes = await fetch(salUrl, {
        headers,
        signal: AbortSignal.timeout(10000),
      });

      if (salRes.status === 429) {
        return NextResponse.json(
          { error: "Open Food Facts search is temporarily rate-limited. Try a barcode lookup or wait a minute." },
          { status: 429 }
        );
      }

      if (salRes.ok) {
        const salData = (await salRes.json()) as { hits?: unknown[] };
        if (Array.isArray(salData.hits)) {
          const payload = { products: salData.hits };
          await setApiCache(cacheKey, "off", payload, 3600);
          return NextResponse.json({ ...payload, cached: false });
        }
      }

      // 2. Fallback to legacy cgi/search.pl if Search-a-licious was unavailable
      const legacyUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        q
      )}&search_simple=1&action=process&json=1&page_size=10&fields=code,product_name,brands,image_front_small_url,nutriscore_grade,nova_group`;

      const upstream = await fetch(legacyUrl, {
        headers,
        signal: AbortSignal.timeout(12000),
      });

      if (upstream.status === 429) {
        return NextResponse.json(
          { error: "Open Food Facts search is temporarily rate-limited. Try a barcode lookup or wait a minute." },
          { status: 429 }
        );
      }

      if (!upstream.ok) {
        logger.warn("OFF search fallback failed", { status: upstream.status });
        return NextResponse.json(
          { error: "Open Food Facts search is temporarily unavailable. Please try a barcode lookup or retry." },
          { status: 502 }
        );
      }

      const data = (await upstream.json()) as { products?: unknown[] };
      const payload = { products: Array.isArray(data.products) ? data.products : [] };
      await setApiCache(cacheKey, "off", payload, 3600);
      return NextResponse.json({ ...payload, cached: false });
    } catch (err) {
      logger.error("OFF search fetch failed", err);
      return NextResponse.json(
        { error: "Search timed out contacting Open Food Facts." },
        { status: 504 }
      );
    }
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}

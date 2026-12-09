import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiCache, setApiCache } from "@/lib/cache";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { getEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

// CheapShark API base URL. All buy links must use https://www.cheapshark.com/redirect?dealID=...
// rather than swapping in our own affiliate tags.
const CHEAPSHARK_BASE = "https://www.cheapshark.com/api/1.0";

const ALLOWED_SORT_BY = new Set([
  "Deal Rating",
  "Title",
  "Savings",
  "Price",
  "Metacritic",
  "Reviews",
  "Release",
  "Store",
  "Recent",
]);

const querySchema = z.object({
  mode: z.enum(["stores", "search", "game", "deals"]).default("deals"),
  title: z.string().trim().min(1).max(120).optional(),
  id: z.string().trim().regex(/^\d+$/).optional(),
  storeID: z.string().trim().regex(/^\d+(,\d+)*$/).optional(),
  upperPrice: z.coerce.number().min(0).max(500).optional(),
  lowerPrice: z.coerce.number().min(0).max(500).optional(),
  minSavings: z.coerce.number().min(0).max(100).optional(),
  sortBy: z.string().optional(),
  desc: z.enum(["0", "1"]).optional(),
  pageNumber: z.coerce.number().int().min(0).max(50).default(0),
  pageSize: z.coerce.number().int().min(1).max(60).default(24),
});

function getUserAgent(): string {
  const env = getEnv();
  const contact = env.CONTACT_EMAIL || env.NEXT_PUBLIC_SITE_URL;
  return `TryAndRate/1.0 (${contact})`;
}

async function fetchCheapShark<T>(pathAndQuery: string): Promise<{
  ok: boolean;
  status: number;
  data?: T;
}> {
  const upstream = await fetch(`${CHEAPSHARK_BASE}${pathAndQuery}`, {
    headers: { "User-Agent": getUserAgent(), Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  });
  if (!upstream.ok) {
    return { ok: false, status: upstream.status };
  }
  const data = (await upstream.json()) as T;
  return { ok: true, status: upstream.status, data };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    mode: searchParams.get("mode") ?? "deals",
    title: searchParams.get("title") ?? undefined,
    id: searchParams.get("id") ?? undefined,
    storeID: searchParams.get("storeID") ?? undefined,
    upperPrice: searchParams.get("upperPrice") ?? undefined,
    lowerPrice: searchParams.get("lowerPrice") ?? undefined,
    minSavings: searchParams.get("minSavings") ?? undefined,
    sortBy: searchParams.get("sortBy") ?? undefined,
    desc: searchParams.get("desc") ?? undefined,
    pageNumber: searchParams.get("pageNumber") ?? 0,
    pageSize: searchParams.get("pageSize") ?? 24,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid query parameters" },
      { status: 400 }
    );
  }

  const ipHash = hashIp(getClientIp(request.headers));
  const rl = await checkRateLimit({
    namespace: "cheapshark",
    identifier: ipHash,
    limit: 30,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit reached. Please wait a moment before making more requests.",
        retryAfterSeconds: rl.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const p = parsed.data;

  try {
    if (p.mode === "stores") {
      const cacheKey = "cs:stores";
      const cached = await getApiCache<unknown[]>(cacheKey);
      if (cached) return NextResponse.json({ stores: cached, cached: true });

      const res = await fetchCheapShark<unknown[]>("/stores");
      if (res.status === 429) {
        return NextResponse.json(
          { error: "Upstream price provider is rate-limiting requests." },
          { status: 429 }
        );
      }
      if (!res.ok || !res.data) {
        return NextResponse.json(
          { error: "Failed to load PC game stores." },
          { status: 502 }
        );
      }
      await setApiCache(cacheKey, "cheapshark", res.data, 86400);
      return NextResponse.json({ stores: res.data, cached: false });
    }

    if (p.mode === "search") {
      if (!p.title) {
        return NextResponse.json({ error: "title is required for search" }, { status: 400 });
      }
      const cacheKey = `cs:search:${p.title.toLowerCase()}`;
      const cached = await getApiCache<unknown[]>(cacheKey);
      if (cached) return NextResponse.json({ games: cached, cached: true });

      const res = await fetchCheapShark<unknown[]>(
        `/games?title=${encodeURIComponent(p.title)}&limit=20`
      );
      if (res.status === 429) {
        return NextResponse.json(
          { error: "CheapShark is temporarily rate-limiting requests." },
          { status: 429 }
        );
      }
      if (!res.ok || !res.data) {
        return NextResponse.json({ error: "Game search failed." }, { status: 502 });
      }
      await setApiCache(cacheKey, "cheapshark", res.data, 600);
      return NextResponse.json({ games: res.data, cached: false });
    }

    if (p.mode === "game") {
      if (!p.id) {
        return NextResponse.json({ error: "id is required for game details" }, { status: 400 });
      }
      const cacheKey = `cs:game:${p.id}`;
      const cached = await getApiCache<unknown>(cacheKey);
      if (cached) return NextResponse.json({ game: cached, cached: true });

      const res = await fetchCheapShark<unknown>(`/games?id=${encodeURIComponent(p.id)}`);
      if (res.status === 404) {
        return NextResponse.json({ error: "Game not found" }, { status: 404 });
      }
      if (res.status === 429) {
        return NextResponse.json(
          { error: "CheapShark is temporarily rate-limiting requests." },
          { status: 429 }
        );
      }
      if (!res.ok || !res.data) {
        return NextResponse.json({ error: "Failed to load game deals." }, { status: 502 });
      }
      await setApiCache(cacheKey, "cheapshark", res.data, 600);
      return NextResponse.json({ game: res.data, cached: false });
    }

    // mode === "deals"
    const qs = new URLSearchParams();
    qs.set("onSale", "1");
    qs.set("pageNumber", String(p.pageNumber));
    qs.set("pageSize", String(p.pageSize));
    const sort = p.sortBy && ALLOWED_SORT_BY.has(p.sortBy) ? p.sortBy : "Deal Rating";
    qs.set("sortBy", sort);
    if (p.desc) qs.set("desc", p.desc);
    if (p.storeID) qs.set("storeID", p.storeID);
    if (p.upperPrice !== undefined) qs.set("upperPrice", String(p.upperPrice));
    if (p.lowerPrice !== undefined) qs.set("lowerPrice", String(p.lowerPrice));

    const cacheKey = `cs:deals:${qs.toString()}:minSav=${p.minSavings ?? 0}`;
    const cached = await getApiCache<unknown[]>(cacheKey);
    if (cached) return NextResponse.json({ deals: cached, cached: true });

    const res = await fetchCheapShark<Array<{ savings?: string }>>(
      `/deals?${qs.toString()}`
    );
    if (res.status === 429) {
      return NextResponse.json(
        { error: "CheapShark is temporarily rate-limiting requests." },
        { status: 429 }
      );
    }
    if (!res.ok || !res.data) {
      return NextResponse.json({ error: "Failed to fetch PC game deals." }, { status: 502 });
    }

    const filtered = p.minSavings
      ? res.data.filter((d) => Number.parseFloat(d.savings ?? "0") >= p.minSavings!)
      : res.data;

    await setApiCache(cacheKey, "cheapshark", filtered, 600);
    return NextResponse.json({ deals: filtered, cached: false });
  } catch (err) {
    logger.error("CheapShark proxy error", err);
    return NextResponse.json(
      { error: "Unable to reach CheapShark right now. Please try again." },
      { status: 504 }
    );
  }
}

# TryAndRate.com

**Tagline:** *Try It. Compare It. Understand It.*  
**Positioning:** TryAndRate is an independent review and consumer-information blog. We
        publish first-hand articles, hands-on impressions, and practical guides
        from trying out new products, websites, apps, video games, and
        books ,helping readers decide what is worth their time and
        money before they buy or sign up
---

## 1. Feature List

- **Public Homepage (`/`)**: Server-rendered hero, two prominent tool quick-entry cards, paginated Latest Articles from MongoDB (with honest empty state when 0 articles exist), Featured Guides, Browse by Category, and editable About section.
- **Food Ingredients Checker (`/food-ingredients-checker`)**:
  - Powered by Open Food Facts API v3 (`/api/v3/product/{barcode}`) and name search (`/cgi/search.pl`) via `/api/food`.
  - GS1 check-digit validation (`EAN-8`, `UPC-A`, `EAN-13`) before any API call.
  - Optional camera scanner (`BarcodeDetector` native API first, lazy-loaded `@zxing/browser` fallback, manual fallback).
  - Structured output: Product overview, ingredients, allergens & traces (icon + text), E-number additives (`src/data/additives.json`), nutrition per 100 g, Nutri-Score & NOVA explanations, data-completeness notice, non-medical disclaimer, and ODbL / DbCL / CC BY-SA attributions.
- **PC Game Finder (`/pc-game-finder`, `/pc-game-finder/top-deals`)**:
  - Powered by CheapShark API (`/api/1.0/deals`, `/games`, `/stores`) via `/api/games`.
  - USD-only pricing, store comparison table with cheapest deal highlighted, historical lowest price + date, Deal Rating, filters (store, max USD price, min discount %, sort), pagination.
  - All outbound store links use `https://www.cheapshark.com/redirect?dealID={dealID}` with `rel="sponsored noopener nofollow"` and commission disclosure.
  - Search/filter URLs automatically emit `noindex, follow`.
- **Editorial Blog & CMS (`/blog`, `/blog/[slug]`, `/category/[slug]`, `/author/[slug]`, `/admin`)**:
  - Single-admin auth (`ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH` argon2id + `jose` JWT `httpOnly`/`SameSite=Strict` cookie + `proxy.ts` edge gate + server-side verification + CSRF Origin/Host & double-submit token + MongoDB TTL login lockout).
  - TipTap editor (H2–H4, paragraph, bold, italic, UL/OL, table, blockquote, link, image with caption, code block), allow-list HTML sanitization (`sanitize-html`), auto TOC, reading time, autosave, revision history + restore, scheduled publishing (`status = "scheduled"` & `publishAt <= now`), 301 redirects on slug change, `revalidateTag` + `revalidatePath` on every mutation.
  - Media library with magic-byte signature validation, `sharp` EXIF stripping, WebP conversion (`thumb` 400w, `medium` 800w, `large` 1400w), GridFS (`default`) or local disk `StorageDriver`, served via `/media/[id]/[size]` with `ETag` and `immutable` cache headers.
  - GridFS storage meter against MongoDB Atlas M0 512 MB limit.
- **SEO, Analytics & AdSense Readiness**:
  - `generateMetadata` per route, JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `Article`, `WebApplication`, `FAQPage`), `/sitemap.xml`, `/robots.txt`, `/feed.xml`.
  - GA4 with Google Consent Mode v2 (`denied` by default, loads only after user consent, equal-prominence Accept/Reject banner, footer "Cookie settings", single `page_view` per App Router navigation).
  - AdSense disabled by default (`NEXT_PUBLIC_ADSENSE_ENABLED=false`), fixed-height `AdSlot` component, `/ads.txt` route.
  - Note: Once AdSense is approved and serving ads to EEA/UK users, integrate a Google-certified CMP (such as Google Funding Choices) before enabling personalized ads.

---

## 2. Project Structure

```text
src/
  app/
    page.tsx                          # Homepage
    layout.tsx                        # Root layout, metadata, Consent/GA4, AdSense flag
    globals.css                       # CSS variables design system
    robots.ts / sitemap.ts / ads.txt/ # SEO & AdSense routes
    feed.xml/route.ts                 # RSS 2.0 feed
    media/[id]/[size]/route.ts        # GridFS / Disk WebP media server with ETag
    food-ingredients-checker/page.tsx # Tool 1 SSR + FAQPage JSON-LD
    pc-game-finder/page.tsx           # Tool 2 SSR + FAQPage JSON-LD
    pc-game-finder/top-deals/page.tsx # Curated top deals
    blog/page.tsx & blog/[slug]/      # Blog index & article pages
    category/[slug]/ & author/[slug]/ # Category & author pages
    about/, contact/, editorial-policy/, privacy-policy/, cookie-policy/, terms-and-conditions/, disclaimer/
    admin/                            # Admin login, CMS dashboard, preview/[id]
    api/
      healthz/route.ts                # Health check
      food/route.ts                   # Open Food Facts proxy + MongoDB TTL cache/rate-limit
      games/route.ts                  # CheapShark proxy + MongoDB TTL cache/rate-limit
      contact/route.ts                # Contact form handler (zod, honeypot, fill-time, TTL rate-limit)
      admin/*                         # Auth, articles, media, site-config, author, contacts, overview
  components/                         # Header, Footer, JsonLd, ConsentAndAnalytics, AdSlot, TipTapEditor, AdminDashboardClient, Tool clients
  data/additives.json                 # Reviewable E-number reference dataset
  lib/                                # env.ts, db.ts, storage.ts, auth.ts, rate-limit.ts, cache.ts, sanitize.ts, barcode.ts, articles.ts, logger.ts
  models/                             # Mongoose schemas (Article, Redirect, Media, SiteConfig, AuthorProfile, ContactSubmission, ApiCache, RateLimit)
  proxy.ts                            # Next.js 16 Edge auth gate for /admin and /api/admin
scripts/
  hash-password.ts                    # `npm run hash-password`
  backup-db.ts                        # `npm run backup-db` (weekly Atlas M0 export)
```

---

## 3. Local Setup

1. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `SESSION_SECRET` (32+ chars), and `ADMIN_EMAIL`.
2. Generate your Argon2id admin password hash:
   ```bash
   npm run hash-password
   ```
   Copy the output `ADMIN_PASSWORD_HASH='...'` into `.env.local`.
3. Run development or production build:
   ```bash
   npm run dev
   # or
   npm run build
   node .next/standalone/server.js
   ```

---

## 4. Voroa Deployment & Hosting Guide

> **Important (`NEXT_PUBLIC_*` build-time inlining):** Next.js inlines `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ENABLED`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ADSENSE_ENABLED`, and `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` **at build time**. On Voroa (or any host), set these environment variables **before** `npm run build` runs. In fact, `npm run build` will intentionally fail if `NEXT_PUBLIC_SITE_URL` is missing, points to `localhost`, or does not use `https://`.

- **Build command:** `npm ci && npm run build`
- **Start command:** Because `output: "standalone"` is enabled in `next.config.ts`, copy `.next/static` into `.next/standalone/.next/static` (and `public/` into `.next/standalone/public`) or run:
  ```bash
  node .next/standalone/server.js
  ```
  *(Alternatively, remove `output: "standalone"` in `next.config.ts` if Voroa runs `npm start` / `next start` directly.)*
- **Health check path:** `/api/healthz`
- **PORT:** Automatically read from `process.env.PORT`.
- **Stateless storage:** Keep `STORAGE_DRIVER=gridfs` so uploaded media persists in MongoDB Atlas even if Voroa's container filesystem is ephemeral.
- **Cold-start / Sleeping warning:** If your Voroa plan sleeps after inactivity, Googlebot crawl latency and Core Web Vitals (TTFB/LCP) will degrade. Upgrade to an always-on plan before applying for Google AdSense.
- **Cloudflare recommendation:** Placing Cloudflare Free DNS/Proxy in front of `tryandrate.com` improves TLS termination, DDoS protection, and edge caching for `/media/[id]/[size].webp` and static assets.

---

## 5. Weekly MongoDB Atlas M0 Backup & Restore

MongoDB Atlas M0 (free tier) does not include automatic cloud backups. Run a weekly export:

```bash
MONGODB_URI="mongodb+srv://..." npm run backup-db
```

This exports all collections (excluding ephemeral `apicaches` and `ratelimits`) into `./backups/<timestamp>/<collection>.json`. To restore a collection:

```bash
mongoimport --uri="mongodb+srv://..." --collection=articles --file=./backups/<timestamp>/articles.json --jsonArray
```

---

## 6. Legal Wording Review Note

Review all legal pages (`/privacy-policy`, `/cookie-policy`, `/terms-and-conditions`, `/disclaimer`) with your legal counsel before launch, especially once `NEXT_PUBLIC_ADSENSE_ENABLED=true` is activated and EEA/UK traffic is served.

---

## 7. Unset "NEEDS MY INPUT" Checklist

Before going live, set these in your environment or Admin CMS:
- `NEXT_PUBLIC_SITE_URL` (e.g. `https://tryandrate.com`)
- `MONGODB_URI` (MongoDB Atlas M0 connection string)
- `ADMIN_PASSWORD_HASH` (via `npm run hash-password`)
- `SESSION_SECRET` (random 32+ char string)
- `CONTACT_EMAIL` (used on `/contact`, `/privacy-policy`, and API `User-Agent` headers)
- `NEXT_PUBLIC_GA_ENABLED` & `NEXT_PUBLIC_GA_MEASUREMENT_ID` (`G-XXXXXXXXXX`)
- `GOOGLE_SITE_VERIFICATION` (optional Search Console token)
- Author name, bio, and photo in `/admin` -> Author Profile
- `NEXT_PUBLIC_ADSENSE_ENABLED` & `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` (only after AdSense approval)
- Voroa plan details (Node version, persistent disk, always-on status, custom domain + HTTPS)

---

## 8. Known Limitations

- **No local `mongod` on build host:** Database-backed integration flows (admin login, article CRUD, contact submission persistence, MongoDB TTL rate-limiting) require a live `MONGODB_URI` to execute end-to-end.
- **Image serving choice:** We serve pre-processed WebP variants (`thumb`, `medium`, `large`) directly from `/media/[id]/[size]` using `<img srcSet sizes width height>` rather than `next/image`, avoiding double-processing by `/_next/image` while preserving `ETag` and `immutable` caching.
- **CSP strategy:** Uses a strict static Content-Security-Policy in `next.config.ts` rather than per-request nonces so Next.js 16 Cache Components and ISR remain cacheable.

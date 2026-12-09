# Editorial Content Requiring Owner Review (`REVIEW_NEEDED.md`)

The sections below were written as accurate, non-promotional explanatory copy for the two tool pages and the Top Deals page. Please review and customize them in your own voice before launch.

## 1. Food Ingredients Checker (`src/app/food-ingredients-checker/page.tsx`)
- **Sections added**:
  - *How the Food Ingredients Checker Works* (Open Food Facts on-demand lookup + temporary caching)
  - *How to Find a Food Barcode* (GS1 UPC-A / EAN-13 / EAN-8 placement + camera scanner note)
  - *How to Read Each Result Section* (Overview, Ingredients order, Allergens vs. Traces, Additives/E-numbers, Nutrition per 100 g)
  - *What Nutri-Score and NOVA Measure (and Their Limits)* (based on Open Food Facts documentation; no health/safety claims)
  - *Why Data May Be Missing or Outdated* (community-contributed disclosure + non-medical disclaimer)
  - *Frequently Asked Questions* (7 visible questions matching `FAQPage` JSON-LD)
- **Planned guide links (`src/config/editorial-plan.ts`)**:
  - `how-to-read-food-ingredient-labels`
  - `what-are-food-additives-and-e-numbers`
  - `how-to-identify-common-food-allergens`
  - `understanding-nutri-score`
  - `understanding-nova-groups`
  *(These links remain hidden until you publish each matching slug in `/admin`.)*

## 2. PC Game Finder (`src/app/pc-game-finder/page.tsx`)
- **Sections added**:
  - *How PC Game Price Comparison Works* (CheapShark server-side lookup + cheapest offer sorting)
  - *Understanding Deal Ratings & Historical Lowest Prices* (CheapShark 0–10 Deal Rating factors + historical low date)
  - *Why Prices Differ Between Storefronts* (independent store promos + DRM/launcher key reminder)
  - *Currency, Pricing Updates & Redirect Disclosure* (USD-only notice + `cheapshark.com/redirect` commission disclosure)
  - *Frequently Asked Questions* (7 visible questions matching `FAQPage` JSON-LD)
- **Planned guide links (`src/config/editorial-plan.ts`)**:
  - `how-to-find-cheap-pc-games`
  - `best-ways-to-compare-pc-game-prices`
  - `how-game-deal-ratings-work`
  - `how-to-find-historical-lowest-game-prices`
  - `pc-game-buying-guides`
  *(These links remain hidden until you publish each matching slug in `/admin`.)*

## 3. Top PC Game Deals (`src/app/pc-game-finder/top-deals/page.tsx`)
- **Intro added**: Explains how the list is ranked by CheapShark Deal Rating, ~10-minute cache window, and how to use the store/price/discount/sort filters.
- **Indexing flag (`src/config/site-flags.ts`)**: `TOP_DEALS_INDEXABLE` is set to `false` (`noindex, follow`, excluded from `sitemap.xml`) until you decide to add deeper editorial curation.

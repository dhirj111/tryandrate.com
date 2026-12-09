"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Search, Tag } from "lucide-react";
import { GAME_NEXT_WORDS, GAME_SUGGESTIONS } from "@/data/search-suggestions";
import { PredictiveSearchInput } from "@/components/PredictiveSearchInput";
import { trackEvent } from "@/lib/analytics";

interface StoreInfo {
  storeID: string;
  storeName: string;
  isActive: number;
}

interface DealItem {
  dealID: string;
  title: string;
  gameID: string;
  storeID: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  dealRating: string;
  metacriticScore?: string;
  steamRatingPercent?: string;
  steamRatingText?: string;
  steamAppID?: string | null;
  thumb: string;
  releaseDate?: number;
}

interface GameSearchHit {
  gameID: string;
  steamAppID?: string | null;
  cheapest: string;
  cheapestDealID: string;
  external: string;
  thumb: string;
}

interface GameDetailResponse {
  info?: {
    title: string;
    steamAppID?: string | null;
    thumb: string;
  };
  cheapestPriceEver?: {
    price: string;
    date: number;
  };
  deals?: {
    storeID: string;
    dealID: string;
    price: string;
    retailPrice: string;
    savings: string;
  }[];
}

function getGameImage(steamAppID?: string | null, thumb?: string): string {
  if (steamAppID) {
    return `https://cdn.cloudflare.steamstatic.com/steam/apps/${steamAppID}/header.jpg`;
  }
  return thumb || "";
}

function formatUsd(val: string | number): string {
  const n = typeof val === "number" ? val : Number.parseFloat(val);
  if (!Number.isFinite(n)) return "N/A";
  return `$${n.toFixed(2)} USD`;
}

export function GameFinderClient({
  initialDealsOnly = false,
}: {
  initialDealsOnly?: boolean;
}) {
  const searchParams = useSearchParams();
  const [stores, setStores] = useState<Map<string, string>>(new Map());
  const [titleQuery, setTitleQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const [minDiscount, setMinDiscount] = useState("");
  const [sortBy, setSortBy] = useState("Deal Rating");
  const [pageNumber, setPageNumber] = useState(0);

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const [deals, setDeals] = useState<DealItem[]>([]);
  const [searchResults, setSearchResults] = useState<GameSearchHit[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [liveGameSuggestions, setLiveGameSuggestions] = useState<string[]>([]);
  const [selectedGame, setSelectedGame] = useState<GameDetailResponse | null>(null);

  useEffect(() => {
    const q = titleQuery.trim();
    if (q.length < 3 || initialDealsOnly) {
      const clearTimer = setTimeout(() => setLiveGameSuggestions([]), 0);
      return () => clearTimeout(clearTimer);
    }
    const timer = setTimeout(() => {
      fetch(`/api/games?mode=search&title=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { games?: GameSearchHit[] } | null) => {
          if (d?.games) {
            setLiveGameSuggestions(d.games.map((g) => g.external).slice(0, 6));
          }
        })
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [titleQuery, initialDealsOnly]);

  useEffect(() => {
    fetch("/api/games?mode=stores")
      .then((r) => r.json())
      .then((d: { stores?: StoreInfo[] }) => {
        if (Array.isArray(d.stores)) {
          const map = new Map<string, string>();
          for (const s of d.stores) {
            if (s.isActive === 1) map.set(s.storeID, s.storeName);
          }
          setStores(map);
        }
      })
      .catch(() => {});
  }, []);

  const loadDeals = useCallback(
    async (page = 0) => {
      setStatus("loading");
      setErrorMsg("");
      setSearchResults([]);
      setHasSearched(false);
      setSelectedGame(null);

      const qs = new URLSearchParams({
        mode: "deals",
        pageNumber: String(page),
        pageSize: "24",
        sortBy,
      });
      if (maxPrice) qs.set("upperPrice", maxPrice);
      if (storeFilter) qs.set("storeID", storeFilter);
      if (minDiscount) qs.set("minSavings", minDiscount);

      try {
        const res = await fetch(`/api/games?${qs.toString()}`);
        const data = (await res.json().catch(() => ({}))) as {
          deals?: DealItem[];
          error?: string;
        };
        if (!res.ok) {
          setStatus("error");
          setErrorMsg(data.error ?? "Failed to load deals.");
          return;
        }
        setDeals(data.deals ?? []);
        setStatus("idle");
      } catch {
        setStatus("error");
        setErrorMsg("Network error loading deals.");
      }
    },
    [maxPrice, storeFilter, minDiscount, sortBy]
  );

  const searchGames = useCallback(async (query: string) => {
    const cleaned = query.trim();
    if (!cleaned) return;
    setStatus("loading");
    setErrorMsg("");
    setSelectedGame(null);
    setHasSearched(true);
    trackEvent("tool_search", { tool: "game", mode: "title" });

    try {
      const res = await fetch(
        `/api/games?mode=search&title=${encodeURIComponent(cleaned)}`
      );
      const data = (await res.json().catch(() => ({}))) as {
        games?: GameSearchHit[];
        error?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error ?? "Game search failed.");
        return;
      }
      setSearchResults(data.games ?? []);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMsg("Network error searching games.");
    }
  }, []);

  const loadGameDetails = async (gameID: string) => {
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(`/api/games?mode=game&id=${encodeURIComponent(gameID)}`);
      const data = (await res.json().catch(() => ({}))) as {
        game?: GameDetailResponse;
        error?: string;
      };
      if (!res.ok || !data.game) {
        setStatus("error");
        setErrorMsg(data.error ?? "Could not load game details.");
        return;
      }
      setSelectedGame(data.game);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMsg("Network error loading game details.");
    }
  };

  useEffect(() => {
    const initialTitle = searchParams.get("title");
    const timer = setTimeout(() => {
      if (initialTitle && !initialDealsOnly) {
        setTitleQuery(initialTitle);
        void searchGames(initialTitle);
      } else {
        void loadDeals(0);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams, initialDealsOnly, searchGames, loadDeals]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (titleQuery.trim()) {
      void searchGames(titleQuery);
    } else {
      setPageNumber(0);
      void loadDeals(0);
    }
  };

  const trackDealClick = (storeName: string, gameTitle: string) => {
    trackEvent("deal_click", { store: storeName, game: gameTitle });
  };

  return (
    <section aria-label="PC Game Finder Tool" style={{ display: "grid", gap: "1.5rem" }}>
      <div className="card">
        {!initialDealsOnly && (
          <form onSubmit={handleSearchSubmit} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
            <label htmlFor="game-search-input" className="skip-link">
              Search PC game title
            </label>
            <PredictiveSearchInput
              id="game-search-input"
              value={titleQuery}
              onChange={setTitleQuery}
              onSelectSuggestion={(val) => void searchGames(val)}
              placeholder="Search PC game title (e.g. Hades, Elden Ring)"
              suggestions={GAME_SUGGESTIONS}
              nextWordMap={GAME_NEXT_WORDS}
              liveSuggestions={liveGameSuggestions}
            />
            <button type="submit" className="btn btn-primary">
              <Search size={16} aria-hidden="true" /> Search games
            </button>
            {searchResults.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setTitleQuery("");
                  setSearchResults([]);
                  setSelectedGame(null);
                  void loadDeals(0);
                }}
              >
                Show Top Deals
              </button>
            )}
          </form>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "0.75rem",
            alignItems: "end",
          }}
        >
          <div>
            <label htmlFor="filter-store" className="label">Store</label>
            <select
              id="filter-store"
              className="select"
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
            >
              <option value="">All active stores</option>
              {[...stores.entries()].map(([id, name]) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-max-price" className="label">Max price (USD)</label>
            <select
              id="filter-max-price"
              className="select"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            >
              <option value="">Any price</option>
              <option value="5">Under $5 USD</option>
              <option value="10">Under $10 USD</option>
              <option value="20">Under $20 USD</option>
              <option value="30">Under $30 USD</option>
            </select>
          </div>
          <div>
            <label htmlFor="filter-min-discount" className="label">Min discount</label>
            <select
              id="filter-min-discount"
              className="select"
              value={minDiscount}
              onChange={(e) => setMinDiscount(e.target.value)}
            >
              <option value="">Any discount</option>
              <option value="25">25% or more</option>
              <option value="50">50% or more</option>
              <option value="75">75% or more</option>
            </select>
          </div>
          <div>
            <label htmlFor="filter-sort" className="label">Sort by</label>
            <select
              id="filter-sort"
              className="select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="Deal Rating">Deal Rating</option>
              <option value="Savings">Highest Discount %</option>
              <option value="Price">Lowest Price (USD)</option>
              <option value="Metacritic">Metacritic Score</option>
              <option value="Reviews">Steam Reviews</option>
              <option value="Recent">Recently Updated</option>
            </select>
          </div>
          <div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: "100%" }}
              onClick={() => {
                setPageNumber(0);
                void loadDeals(0);
              }}
            >
              Apply filters
            </button>
          </div>
        </div>

        <p className="small muted" style={{ marginTop: "0.9rem", marginBottom: 0 }}>
          All prices are shown in <strong>USD</strong> as reported by CheapShark.
          Deals change frequently and may differ at checkout. Outbound store links
          route through CheapShark and may earn a commission at no extra cost to you.
        </p>
      </div>

      {status === "loading" && (
        <div className="alert alert-info" role="status">
          Loading live PC game pricing...
        </div>
      )}

      {status === "error" && (
        <div className="alert alert-danger" role="alert">
          {errorMsg}
        </div>
      )}

      {/* Selected Game Store Comparison View */}
      {selectedGame && selectedGame.info && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <img
                src={getGameImage(selectedGame.info.steamAppID, selectedGame.info.thumb)}
                alt={selectedGame.info.title}
                width={230}
                height={107}
                style={{ objectFit: "cover", borderRadius: "var(--radius-sm)", background: "#18181b" }}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (selectedGame.info?.thumb && target.src !== selectedGame.info.thumb) {
                    target.src = selectedGame.info.thumb;
                  } else {
                    target.style.display = "none";
                  }
                }}
              />
              <div>
                <h2 style={{ marginBottom: "0.25rem" }}>{selectedGame.info.title}</h2>
                {selectedGame.cheapestPriceEver && (
                  <p className="small muted" style={{ margin: 0 }}>
                    <strong>Historical lowest price:</strong>{" "}
                    {formatUsd(selectedGame.cheapestPriceEver.price)} (on{" "}
                    {new Date(selectedGame.cheapestPriceEver.date * 1000).toLocaleDateString("en-US")})
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelectedGame(null)}
            >
              Close comparison
            </button>
          </div>

          <div style={{ overflowX: "auto", marginTop: "1rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--color-surface-subtle)" }}>
                  <th style={{ textAlign: "left", padding: "0.6rem", border: "1px solid var(--color-border)" }}>Store</th>
                  <th style={{ textAlign: "right", padding: "0.6rem", border: "1px solid var(--color-border)" }}>Current Price</th>
                  <th style={{ textAlign: "right", padding: "0.6rem", border: "1px solid var(--color-border)" }}>Original Price</th>
                  <th style={{ textAlign: "right", padding: "0.6rem", border: "1px solid var(--color-border)" }}>Discount</th>
                  <th style={{ textAlign: "right", padding: "0.6rem", border: "1px solid var(--color-border)" }}>Store Link</th>
                </tr>
              </thead>
              <tbody>
                {(selectedGame.deals ?? []).map((d, idx) => {
                  const storeName = stores.get(d.storeID) ?? `Store #${d.storeID}`;
                  const savingsPct = Math.round(Number.parseFloat(d.savings));
                  const isCheapest = idx === 0;
                  return (
                    <tr
                      key={d.dealID}
                      style={isCheapest ? { background: "var(--color-accent-soft)" } : undefined}
                    >
                      <td style={{ padding: "0.6rem", border: "1px solid var(--color-border)", fontWeight: isCheapest ? 700 : 400 }}>
                        {storeName}{" "}
                        {isCheapest && <span className="badge badge-accent">Cheapest</span>}
                      </td>
                      <td style={{ padding: "0.6rem", border: "1px solid var(--color-border)", textAlign: "right", fontWeight: 700 }}>
                        {formatUsd(d.price)}
                      </td>
                      <td style={{ padding: "0.6rem", border: "1px solid var(--color-border)", textAlign: "right" }}>
                        {formatUsd(d.retailPrice)}
                      </td>
                      <td style={{ padding: "0.6rem", border: "1px solid var(--color-border)", textAlign: "right" }}>
                        {savingsPct > 0 ? `-${savingsPct}%` : "0%"}
                      </td>
                      <td style={{ padding: "0.6rem", border: "1px solid var(--color-border)", textAlign: "right" }}>
                        <a
                          href={`https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(d.dealID)}`}
                          target="_blank"
                          rel="sponsored noopener nofollow"
                          className="btn btn-primary"
                          style={{ padding: "0.35rem 0.75rem", fontSize: "0.85rem" }}
                          onClick={() => trackDealClick(storeName, selectedGame.info!.title)}
                        >
                          View deal <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Search Results */}
      {hasSearched && status === "idle" && searchResults.length === 0 && (
        <div className="alert alert-warning" role="status">
          No PC games found matching &ldquo;{titleQuery}&rdquo;. Try another title or click &ldquo;Show Top Deals&rdquo;.
        </div>
      )}

      {searchResults.length > 0 && (
        <div>
          <h2>Search Results ({searchResults.length})</h2>
          <div className="grid-3">
            {searchResults.map((g) => (
              <div key={g.gameID} className="card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <img
                  src={getGameImage(g.steamAppID, g.thumb)}
                  alt={g.external}
                  width={460}
                  height={215}
                  loading="lazy"
                  style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "var(--radius-sm)", background: "#18181b" }}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (g.thumb && target.src !== g.thumb) {
                      target.src = g.thumb;
                    } else {
                      target.style.display = "none";
                    }
                  }}
                />
                <h3 style={{ margin: 0 }}>{g.external}</h3>
                <p className="muted small" style={{ margin: 0 }}>
                  Lowest current offer: <strong>{formatUsd(g.cheapest)}</strong>
                </p>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => void loadGameDetails(g.gameID)}
                  >
                    Compare stores
                  </button>
                  <a
                    href={`https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(g.cheapestDealID)}`}
                    target="_blank"
                    rel="sponsored noopener nofollow"
                    className="btn btn-secondary"
                    onClick={() => trackDealClick("CheapShark", g.external)}
                  >
                    Best deal <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Deals Grid */}
      {searchResults.length === 0 && deals.length > 0 && (
        <div>
          <h2>Top Deals Now</h2>
          <div className="grid-3">
            {deals.map((deal) => {
              const storeName = stores.get(deal.storeID) ?? `Store #${deal.storeID}`;
              const savingsPct = Math.round(Number.parseFloat(deal.savings));
              return (
                <article key={deal.dealID} className="card" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <img
                    src={getGameImage(deal.steamAppID, deal.thumb)}
                    alt={deal.title}
                    width={460}
                    height={215}
                    loading="lazy"
                    style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "var(--radius-sm)", background: "#18181b" }}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (deal.thumb && target.src !== deal.thumb) {
                        target.src = deal.thumb;
                      } else {
                        target.style.display = "none";
                      }
                    }}
                  />
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                    <span className="badge badge-accent">
                      <Tag size={12} aria-hidden="true" /> -{savingsPct}%
                    </span>
                    <span className="badge">{storeName}</span>
                    {deal.dealRating && (
                      <span className="small muted">Rating: {deal.dealRating}/10</span>
                    )}
                  </div>
                  <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{deal.title}</h3>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                    <strong style={{ fontSize: "1.1rem" }}>{formatUsd(deal.salePrice)}</strong>
                    <span className="small muted" style={{ textDecoration: "line-through" }}>
                      {formatUsd(deal.normalPrice)}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => void loadGameDetails(deal.gameID)}
                    >
                      All stores
                    </button>
                    <a
                      href={`https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(deal.dealID)}`}
                      target="_blank"
                      rel="sponsored noopener nofollow"
                      className="btn btn-primary"
                      onClick={() => trackDealClick(storeName, deal.title)}
                    >
                      Get deal <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pageNumber === 0}
              onClick={() => {
                const next = Math.max(0, pageNumber - 1);
                setPageNumber(next);
                void loadDeals(next);
              }}
            >
              &larr; Previous page
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={deals.length < 24}
              onClick={() => {
                const next = pageNumber + 1;
                setPageNumber(next);
                void loadDeals(next);
              }}
            >
              Next page &rarr;
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

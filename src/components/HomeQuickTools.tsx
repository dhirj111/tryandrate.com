"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ScanBarcode, Gamepad2, ArrowRight } from "lucide-react";
import {
  FOOD_NEXT_WORDS,
  FOOD_SUGGESTIONS,
  GAME_NEXT_WORDS,
  GAME_SUGGESTIONS,
} from "@/data/search-suggestions";
import { PredictiveSearchInput } from "@/components/PredictiveSearchInput";

export function HomeQuickTools() {
  const router = useRouter();
  const [barcode, setBarcode] = useState("");
  const [gameQuery, setGameQuery] = useState("");

  const handleFoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = barcode.trim();
    if (!cleaned) {
      router.push("/food-ingredients-checker");
      return;
    }
    if (/^\d{8,14}$/.test(cleaned)) {
      router.push(`/food-ingredients-checker?barcode=${encodeURIComponent(cleaned)}`);
    } else {
      router.push(`/food-ingredients-checker?q=${encodeURIComponent(cleaned)}`);
    }
  };

  const handleGameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = gameQuery.trim();
    if (!cleaned) {
      router.push("/pc-game-finder");
      return;
    }
    router.push(`/pc-game-finder?title=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="showcase-frame" role="region" aria-label="Quick Tool Launcher">
      <div className="showcase-frame-bar">
        <div className="showcase-frame-status">
          <span className="showcase-live-dot" aria-hidden="true" />
          <span>Interactive quick-launch tools — live lookups</span>
        </div>
        <span className="pill-mono" style={{ padding: "0.2rem 0.55rem", fontSize: "0.7rem" }}>
          Open Food Facts &middot; CheapShark
        </span>
      </div>

      <div style={{ display: "grid", gap: "1px", background: "var(--color-border)" }}>
        {/* Tool 1: Food Ingredients Checker */}
        <div style={{ background: "var(--color-surface)", padding: "1.35rem 1.4rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
              <ScanBarcode size={20} aria-hidden="true" color="var(--color-accent)" />
              <h2 style={{ margin: 0, fontSize: "1.12rem" }}>Food Ingredients Checker</h2>
            </div>
            <span className="badge badge-accent">EAN / UPC &middot; Allergens</span>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            Inspect packaged food ingredients, allergens, E-numbers, nutrition
            per 100 g, Nutri-Score, and NOVA processing group.
          </p>
          <form onSubmit={handleFoodSubmit} style={{ display: "flex", gap: "0.5rem" }}>
            <label htmlFor="home-food-input" className="skip-link">
              Barcode or product name
            </label>
            <PredictiveSearchInput
              id="home-food-input"
              value={barcode}
              onChange={setBarcode}
              onSelectSuggestion={(val) => {
                const cleaned = val.trim();
                if (/^\d{8,14}$/.test(cleaned)) {
                  router.push(`/food-ingredients-checker?barcode=${encodeURIComponent(cleaned)}`);
                } else {
                  router.push(`/food-ingredients-checker?q=${encodeURIComponent(cleaned)}`);
                }
              }}
              placeholder="e.g. 3017620422003 or oat milk"
              suggestions={FOOD_SUGGESTIONS}
              nextWordMap={FOOD_NEXT_WORDS}
            />
            <button type="submit" className="btn btn-primary" style={{ whiteSpace: "nowrap" }}>
              Check <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>
          <div>
            <Link href="/food-ingredients-checker" className="small" style={{ fontWeight: 600 }}>
              Open full Food Checker &amp; camera scanner &rarr;
            </Link>
          </div>
        </div>

        {/* Tool 2: PC Game Finder */}
        <div style={{ background: "var(--color-surface)", padding: "1.35rem 1.4rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
              <Gamepad2 size={20} aria-hidden="true" color="var(--color-accent)" />
              <h2 style={{ margin: 0, fontSize: "1.12rem" }}>PC Game Finder</h2>
            </div>
            <span className="badge badge-accent">Live USD &middot; Deal Rating</span>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            Compare live USD prices, discounts, Deal Ratings, and historical
            lowest prices across authorized digital PC storefronts.
          </p>
          <form onSubmit={handleGameSubmit} style={{ display: "flex", gap: "0.5rem" }}>
            <label htmlFor="home-game-input" className="skip-link">
              PC game title
            </label>
            <PredictiveSearchInput
              id="home-game-input"
              value={gameQuery}
              onChange={setGameQuery}
              onSelectSuggestion={(val) => {
                router.push(`/pc-game-finder?title=${encodeURIComponent(val.trim())}`);
              }}
              placeholder="e.g. Elden Ring or Hades"
              suggestions={GAME_SUGGESTIONS}
              nextWordMap={GAME_NEXT_WORDS}
            />
            <button type="submit" className="btn btn-primary" style={{ whiteSpace: "nowrap" }}>
              Compare <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>
          <div>
            <Link href="/pc-game-finder" className="small" style={{ fontWeight: 600 }}>
              Browse deals &amp; filter PC stores &rarr;
            </Link>
          </div>
        </div>
      </div>

      <div
        style={{
          background: "var(--color-surface-alt)",
          borderTop: "1px solid var(--color-border)",
          padding: "0.65rem 1.25rem",
          fontSize: "0.75rem",
          color: "var(--color-text-muted)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <span>Server-proxied lookups &middot; Cached cleanly</span>
        <span>Not medical or financial advice</span>
      </div>
    </div>
  );
}

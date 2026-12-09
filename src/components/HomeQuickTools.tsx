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
    <section aria-label="Consumer Tools" className="section-tight">
      <div className="grid-2">
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <ScanBarcode size={22} aria-hidden="true" color="var(--color-accent)" />
            <h2 style={{ margin: 0, fontSize: "1.35rem" }}>Food Ingredients Checker</h2>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            Enter a packaged food barcode (EAN-8, EAN-13, UPC-A) or product name
            to inspect ingredients, allergens, E-number additives, nutrition per
            100 g, Nutri-Score, and NOVA group.
          </p>
          <form
            onSubmit={handleFoodSubmit}
            style={{ display: "flex", gap: "0.5rem", marginTop: "auto" }}
          >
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
              Check <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <div>
            <Link href="/food-ingredients-checker" className="small" style={{ fontWeight: 600 }}>
              Open full Food Checker &amp; camera scanner &rarr;
            </Link>
          </div>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <Gamepad2 size={22} aria-hidden="true" color="var(--color-accent)" />
            <h2 style={{ margin: 0, fontSize: "1.35rem" }}>PC Game Finder</h2>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            Search PC games to compare live store prices in USD, check discount
            percentages, view Deal Ratings, and see historical lowest prices
            across official digital storefronts.
          </p>
          <form
            onSubmit={handleGameSubmit}
            style={{ display: "flex", gap: "0.5rem", marginTop: "auto" }}
          >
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
              Compare <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/pc-game-finder" className="small" style={{ fontWeight: 600 }}>
              Open PC Game Finder &rarr;
            </Link>
            <Link href="/pc-game-finder/top-deals" className="small" style={{ fontWeight: 600 }}>
              Browse top deals &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

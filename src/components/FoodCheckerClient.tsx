"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Info,
  Search,
  X,
} from "lucide-react";
import additivesData from "@/data/additives.json";
import { FOOD_NEXT_WORDS, FOOD_SUGGESTIONS } from "@/data/search-suggestions";
import { PredictiveSearchInput } from "@/components/PredictiveSearchInput";
import { validateBarcode } from "@/lib/barcode";
import { trackEvent } from "@/lib/analytics";

interface AdditiveEntry {
  name: string;
  category: string;
  note: string;
}

const ADDITIVES_MAP = additivesData as Record<string, AdditiveEntry>;

interface OffProduct {
  code?: string;
  product_name?: string;
  brands?: string;
  image_front_url?: string;
  ingredients_text?: string;
  ingredients?: { text?: string; percent_estimate?: number }[];
  allergens_tags?: string[];
  traces_tags?: string[];
  additives_tags?: string[];
  nutriments?: Record<string, number | string | undefined>;
  nutriscore_grade?: string;
  nova_group?: number;
  quantity?: string;
  categories?: string;
}

interface OffSearchHit {
  code?: string;
  product_name?: string;
  brands?: string;
  image_front_small_url?: string;
  nutriscore_grade?: string;
  nova_group?: number;
}

type LookupState =
  | "idle"
  | "loading"
  | "success"
  | "not-found"
  | "api-error"
  | "rate-limited";

function formatTag(tag: string): string {
  return tag
    .replace(/^[a-z]{2}:/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getNutriScoreExplanation(grade?: string): string {
  const g = grade?.toLowerCase();
  switch (g) {
    case "a":
      return "Nutri-Score A represents the highest nutritional quality rating in the Nutri-Score system, based on energy, sugars, saturated fat, sodium, fiber, protein, and fruit/vegetable content per 100 g or 100 ml.";
    case "b":
      return "Nutri-Score B indicates favorable overall nutritional balance within its category according to the Nutri-Score formula.";
    case "c":
      return "Nutri-Score C indicates moderate nutritional balance—often a mix of beneficial nutrients and moderate amounts of sugar, saturated fat, or salt.";
    case "d":
      return "Nutri-Score D indicates higher levels of energy, sugars, saturated fat, or sodium relative to fiber and protein per 100 g.";
    case "e":
      return "Nutri-Score E represents the lowest score on the A–E Nutri-Score scale, typically assigned to foods high in sugar, saturated fat, sodium, or calories per 100 g.";
    default:
      return "Not available in the database. Nutri-Score requires complete nutrition and category data to compute.";
  }
}

function getNovaExplanation(nova?: number): string {
  switch (nova) {
    case 1:
      return "NOVA Group 1: Unprocessed or minimally processed foods (such as fresh fruit, plain grains, milk, or eggs).";
    case 2:
      return "NOVA Group 2: Processed culinary ingredients (such as oils, butter, sugar, and salt) derived from Group 1 foods.";
    case 3:
      return "NOVA Group 3: Processed foods made by combining Group 1 foods with Group 2 ingredients (such as canned vegetables, simple cheeses, or freshly baked bread).";
    case 4:
      return "NOVA Group 4: Ultra-processed food and drink formulations made mostly from extracted substances and industrial additives (such as emulsifiers, sweeteners, or flavorings).";
    default:
      return "Not available in the database. NOVA classification requires an ingredients list.";
  }
}

const NUTRIMENT_ROWS: { key: string; label: string; unit: string }[] = [
  { key: "energy-kcal_100g", label: "Energy", unit: "kcal" },
  { key: "fat_100g", label: "Fat", unit: "g" },
  { key: "saturated-fat_100g", label: "Saturated fat", unit: "g" },
  { key: "carbohydrates_100g", label: "Carbohydrates", unit: "g" },
  { key: "sugars_100g", label: "Sugars", unit: "g" },
  { key: "fiber_100g", label: "Dietary fiber", unit: "g" },
  { key: "proteins_100g", label: "Protein", unit: "g" },
  { key: "salt_100g", label: "Salt", unit: "g" },
  { key: "sodium_100g", label: "Sodium", unit: "g" },
];

export function FoodCheckerClient() {
  const searchParams = useSearchParams();
  const [inputVal, setInputVal] = useState("");
  const [state, setState] = useState<LookupState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [product, setProduct] = useState<OffProduct | null>(null);
  const [searchResults, setSearchResults] = useState<OffSearchHit[]>([]);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stopScanRef = useRef<(() => void) | null>(null);

  const lookupBarcode = useCallback(async (rawBarcode: string) => {
    const check = validateBarcode(rawBarcode);
    if (!check.valid || !check.normalized) {
      setState("api-error");
      setErrorMsg(check.error ?? "Invalid barcode.");
      setProduct(null);
      setSearchResults([]);
      return;
    }

    setState("loading");
    setErrorMsg("");
    setSearchResults([]);
    trackEvent("tool_search", { tool: "food", mode: "barcode" });

    try {
      const res = await fetch(
        `/api/food?barcode=${encodeURIComponent(check.normalized)}`
      );
      const data = (await res.json().catch(() => ({}))) as {
        found?: boolean;
        product?: OffProduct;
        error?: string;
      };

      if (res.status === 429) {
        setState("rate-limited");
        setErrorMsg(
          data.error ?? "Rate limit reached. Please wait a moment and try again."
        );
        setProduct(null);
        return;
      }

      if (res.status === 404 || !data.found || !data.product) {
        setState("not-found");
        setProduct(null);
        return;
      }

      if (!res.ok) {
        setState("api-error");
        setErrorMsg(data.error ?? "Failed to fetch product data.");
        setProduct(null);
        return;
      }

      setProduct(data.product);
      setState("success");
    } catch {
      setState("api-error");
      setErrorMsg("Network error while looking up product.");
      setProduct(null);
    }
  }, []);

  const searchByName = useCallback(async (query: string) => {
    const cleaned = query.trim();
    if (cleaned.length < 2) {
      setState("api-error");
      setErrorMsg("Enter at least 2 characters to search by product name.");
      return;
    }

    setState("loading");
    setErrorMsg("");
    setProduct(null);
    trackEvent("tool_search", { tool: "food", mode: "name" });

    try {
      const res = await fetch(`/api/food?q=${encodeURIComponent(cleaned)}`);
      const data = (await res.json().catch(() => ({}))) as {
        products?: OffSearchHit[];
        error?: string;
      };

      if (res.status === 429) {
        setState("rate-limited");
        setErrorMsg(
          data.error ?? "Search rate limit reached. Try a barcode lookup or wait a minute."
        );
        return;
      }

      if (!res.ok) {
        setState("api-error");
        setErrorMsg(data.error ?? "Product search failed.");
        return;
      }

      const hits = data.products ?? [];
      setSearchResults(hits);
      setState(hits.length > 0 ? "success" : "not-found");
    } catch {
      setState("api-error");
      setErrorMsg("Network error during product search.");
    }
  }, []);

  useEffect(() => {
    const initialBarcode = searchParams.get("barcode");
    const initialQ = searchParams.get("q");
    if (!initialBarcode && !initialQ) return;
    const timer = setTimeout(() => {
      if (initialBarcode) {
        setInputVal(initialBarcode);
        void lookupBarcode(initialBarcode);
      } else if (initialQ) {
        setInputVal(initialQ);
        void searchByName(initialQ);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams, lookupBarcode, searchByName]);

  const stopCamera = useCallback(() => {
    if (stopScanRef.current) {
      stopScanRef.current();
      stopScanRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCameraScan = async () => {
    setScanError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("Camera access is not supported in this browser. Please enter the barcode manually.");
      return;
    }

    setScanning(true);

    // 1. Prefer native BarcodeDetector if supported
    const WinWithBD = window as unknown as {
      BarcodeDetector?: new (opts?: { formats?: string[] }) => {
        detect: (source: HTMLVideoElement) => Promise<{ rawValue?: string }[]>;
      };
    };

    if (WinWithBD.BarcodeDetector) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const detector = new WinWithBD.BarcodeDetector({
          formats: ["ean_13", "ean_8", "upc_a"],
        });
        let active = true;
        stopScanRef.current = () => {
          active = false;
          stream.getTracks().forEach((t) => t.stop());
        };

        const tick = async () => {
          if (!active || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const raw = codes[0]?.rawValue;
            if (raw) {
              stopCamera();
              setInputVal(raw);
              trackEvent("barcode_scan", { method: "native" });
              void lookupBarcode(raw);
              return;
            }
          } catch {
            // Continue scanning
          }
          if (active) requestAnimationFrame(() => void tick());
        };
        requestAnimationFrame(() => void tick());
        return;
      } catch {
        // Fall through to @zxing/browser
      }
    }

    // 2. Lazy-load @zxing/browser fallback only when needed
    try {
      const { BrowserMultiFormatReader } = await import("@zxing/browser");
      const reader = new BrowserMultiFormatReader();
      if (!videoRef.current) {
        setScanning(false);
        return;
      }
      const controls = await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result) => {
          if (result) {
            const text = result.getText();
            controls.stop();
            stopScanRef.current = null;
            setScanning(false);
            setInputVal(text);
            trackEvent("barcode_scan", { method: "zxing" });
            void lookupBarcode(text);
          }
        }
      );
      stopScanRef.current = () => controls.stop();
    } catch {
      setScanning(false);
      setScanError(
        "Unable to access camera or start barcode scanner. You can type the barcode digits manually above."
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    if (/^[\d\s-]+$/.test(trimmed)) {
      void lookupBarcode(trimmed);
    } else {
      void searchByName(trimmed);
    }
  };

  const nutritionRows = product?.nutriments
    ? NUTRIMENT_ROWS.filter(
        (r) =>
          product.nutriments?.[r.key] !== undefined &&
          product.nutriments?.[r.key] !== null &&
          product.nutriments?.[r.key] !== ""
      )
    : [];

  return (
    <section aria-label="Food Ingredients Checker Tool" className="card" style={{ marginBottom: "2rem" }}>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
        <label htmlFor="food-barcode-input" className="label">
          Enter a barcode (EAN-8, UPC-A, EAN-13) or product name
        </label>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <PredictiveSearchInput
            id="food-barcode-input"
            value={inputVal}
            onChange={setInputVal}
            onSelectSuggestion={(val) => {
              if (/^[\d\s-]+$/.test(val.trim())) {
                void lookupBarcode(val.trim());
              } else {
                void searchByName(val);
              }
            }}
            placeholder="e.g. 3017620422003 or oat milk"
            suggestions={FOOD_SUGGESTIONS}
            nextWordMap={FOOD_NEXT_WORDS}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={state === "loading"}
          >
            <Search size={16} aria-hidden="true" />
            {state === "loading" ? "Checking..." : "Check product"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={scanning ? stopCamera : () => void startCameraScan()}
          >
            {scanning ? (
              <>
                <X size={16} aria-hidden="true" /> Stop camera
              </>
            ) : (
              <>
                <Camera size={16} aria-hidden="true" /> Scan barcode
              </>
            )}
          </button>
        </div>
        <div className="small muted" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <span>Try sample barcode:</span>
          <button
            type="button"
            className="footer-link-btn"
            style={{ color: "var(--color-accent)", textDecoration: "underline" }}
            onClick={() => {
              setInputVal("3017620422003");
              void lookupBarcode("3017620422003");
            }}
          >
            3017620422003
          </button>
          <button
            type="button"
            className="footer-link-btn"
            style={{ color: "var(--color-accent)", textDecoration: "underline" }}
            onClick={() => {
              setInputVal("5449000000996");
              void lookupBarcode("5449000000996");
            }}
          >
            5449000000996
          </button>
        </div>
      </form>

      {scanError && (
        <div className="alert alert-warning" style={{ marginTop: "1rem" }}>
          {scanError}
        </div>
      )}

      {scanning && (
        <div style={{ marginTop: "1rem" }}>
          <video
            ref={videoRef}
            muted
            playsInline
            style={{
              width: "100%",
              maxWidth: "420px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border)",
            }}
          />
          <p className="small muted">Point your camera at a product barcode.</p>
        </div>
      )}

      {state === "loading" && (
        <div className="alert alert-info" style={{ marginTop: "1.25rem" }} role="status">
          Looking up product record...
        </div>
      )}

      {state === "rate-limited" && (
        <div className="alert alert-warning" style={{ marginTop: "1.25rem" }} role="alert">
          {errorMsg}
        </div>
      )}

      {state === "api-error" && (
        <div className="alert alert-danger" style={{ marginTop: "1.25rem" }} role="alert">
          {errorMsg}
        </div>
      )}

      {state === "not-found" && (
        <div className="alert alert-warning" style={{ marginTop: "1.25rem" }} role="status">
          <strong>Product not found.</strong> No matching record was found in Open
          Food Facts. Double-check the barcode digits or try searching by product name.
        </div>
      )}

      {state === "success" && searchResults.length > 0 && !product && (
        <div style={{ marginTop: "1.5rem" }}>
          <h3>Select a product ({searchResults.length} results)</h3>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {searchResults.map((hit, idx) => (
              <div
                key={hit.code ?? idx}
                className="card"
                style={{
                  padding: "0.9rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  {hit.image_front_small_url && (
                    <img
                      src={hit.image_front_small_url}
                      alt={hit.product_name || "Product"}
                      width={48}
                      height={48}
                      style={{ objectFit: "contain", borderRadius: "4px" }}
                    />
                  )}
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {hit.product_name || "Unnamed product"}
                    </div>
                    <div className="small muted">
                      {hit.brands || "Brand not listed"} &middot; Barcode:{" "}
                      <code>{hit.code || "N/A"}</code>
                    </div>
                  </div>
                </div>
                {hit.code && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setInputVal(hit.code!);
                      void lookupBarcode(hit.code!);
                    }}
                  >
                    Inspect
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {state === "success" && product && (
        <div style={{ marginTop: "1.75rem", display: "grid", gap: "1.5rem" }}>
          {/* 1. Product Overview */}
          <div
            style={{
              display: "flex",
              gap: "1.25rem",
              flexWrap: "wrap",
              alignItems: "flex-start",
              borderBottom: "1px solid var(--color-border)",
              paddingBottom: "1.25rem",
            }}
          >
            {product.image_front_url && (
              <img
                src={product.image_front_url}
                alt={product.product_name || "Product packaging"}
                width={140}
                height={140}
                style={{
                  objectFit: "contain",
                  background: "#fff",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-sm)",
                  padding: "0.25rem",
                }}
              />
            )}
            <div style={{ flex: "1 1 260px" }}>
              <span className="badge" style={{ marginBottom: "0.4rem" }}>
                Third-party database record
              </span>
              <h2 style={{ marginBottom: "0.25rem" }}>
                {product.product_name || "Not available in the database"}
              </h2>
              <p className="muted" style={{ marginBottom: "0.4rem" }}>
                <strong>Brand:</strong>{" "}
                {product.brands || "Not available in the database."}
              </p>
              <p className="muted small" style={{ marginBottom: "0.25rem" }}>
                <strong>Quantity:</strong>{" "}
                {product.quantity || "Not available in the database."} &middot;{" "}
                <strong>Barcode:</strong> <code>{product.code || inputVal}</code>
              </p>
              <p className="muted small" style={{ margin: 0 }}>
                <strong>Categories:</strong>{" "}
                {product.categories || "Not available in the database."}
              </p>
            </div>
          </div>

          {/* 2. Ingredients Breakdown */}
          <div>
            <h3>Ingredients Breakdown</h3>
            {product.ingredients_text ? (
              <p>{product.ingredients_text}</p>
            ) : (
              <p className="muted">Not available in the database.</p>
            )}
          </div>

          {/* 3. Allergens and May Contain Traces */}
          <div>
            <h3>Allergens &amp; Traces</h3>
            <div className="grid-2">
              <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  <AlertTriangle size={18} aria-hidden="true" />
                  <span>Declared Allergens</span>
                </div>
                {product.allergens_tags && product.allergens_tags.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
                    {product.allergens_tags.map((tag) => (
                      <li key={tag}>{formatTag(tag)}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="small" style={{ margin: 0 }}>
                    Not available in the database. Always check physical packaging.
                  </p>
                )}
              </div>

              <div className="alert alert-info" style={{ marginBottom: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  <Info size={18} aria-hidden="true" />
                  <span>May Contain (Traces)</span>
                </div>
                {product.traces_tags && product.traces_tags.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
                    {product.traces_tags.map((tag) => (
                      <li key={tag}>{formatTag(tag)}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="small" style={{ margin: 0 }}>
                    Not available in the database.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 4. Additives with E-numbers */}
          <div>
            <h3>Additives &amp; E-Numbers</h3>
            {product.additives_tags && product.additives_tags.length > 0 ? (
              <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
                {product.additives_tags.map((tag) => {
                  const code = tag.replace(/^[a-z]{2}:/, "").toLowerCase();
                  const info = ADDITIVES_MAP[code];
                  return (
                    <li key={tag} style={{ marginBottom: "0.4rem" }}>
                      <strong>{code.toUpperCase()}</strong>
                      {info ? (
                        <>
                          {" "}
                          &mdash; {info.name} ({info.category}):{" "}
                          <span className="muted">{info.note}</span>
                        </>
                      ) : (
                        <span className="muted">
                          {" "}
                          &mdash; Listed in Open Food Facts taxonomy ({formatTag(tag)}).
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="muted">Not available in the database.</p>
            )}
          </div>

          {/* 5. Nutrition per 100 g */}
          <div>
            <h3>Nutrition Facts (per 100 g / 100 ml)</h3>
            {nutritionRows.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--color-surface-subtle)" }}>
                      <th style={{ textAlign: "left", padding: "0.5rem", border: "1px solid var(--color-border)" }}>
                        Nutrient
                      </th>
                      <th style={{ textAlign: "right", padding: "0.5rem", border: "1px solid var(--color-border)" }}>
                        Amount per 100 g
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {nutritionRows.map((row) => (
                      <tr key={row.key}>
                        <td style={{ padding: "0.5rem", border: "1px solid var(--color-border)" }}>
                          {row.label}
                        </td>
                        <td style={{ padding: "0.5rem", border: "1px solid var(--color-border)", textAlign: "right" }}>
                          {product.nutriments?.[row.key]} {row.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted">Not available in the database.</p>
            )}
          </div>

          {/* 6. Nutri-Score and NOVA */}
          <div className="grid-2">
            <div className="card" style={{ padding: "1rem" }}>
              <h3 style={{ marginBottom: "0.35rem" }}>
                Nutri-Score:{" "}
                {product.nutriscore_grade
                  ? product.nutriscore_grade.toUpperCase()
                  : "Not available"}
              </h3>
              <p className="small muted" style={{ margin: 0 }}>
                {getNutriScoreExplanation(product.nutriscore_grade)}
              </p>
            </div>
            <div className="card" style={{ padding: "1rem" }}>
              <h3 style={{ marginBottom: "0.35rem" }}>
                NOVA Group:{" "}
                {product.nova_group ? `Group ${product.nova_group}` : "Not available"}
              </h3>
              <p className="small muted" style={{ margin: 0 }}>
                {getNovaExplanation(product.nova_group)}
              </p>
            </div>
          </div>

          {/* 7. Data Completeness & Disclaimer */}
          <div className="alert alert-info" style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, marginBottom: "0.25rem" }}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>Data Completeness &amp; Medical Notice</span>
            </div>
            <p className="small" style={{ marginBottom: "0.25rem" }}>
              Data is community-contributed and may be incomplete or differ from
              current packaging. TryAndRate does not evaluate products as safe,
              unsafe, healthy, or unhealthy.
            </p>
            <p className="small" style={{ margin: 0 }}>
              <strong>Not medical or dietary advice:</strong> Always read the
              physical product label before consumption, especially for
              allergies.
            </p>
          </div>

          {/* 8. Source Attribution */}
          <p className="small muted" style={{ margin: 0 }}>
            Source:{" "}
            <a
              href={`https://world.openfoodfacts.org/product/${encodeURIComponent(
                product.code || inputVal
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Food Facts
            </a>{" "}
            &mdash; Database licensed under{" "}
            <a
              href="https://opendatacommons.org/licenses/odbl/"
              target="_blank"
              rel="noopener noreferrer"
            >
              ODbL
            </a>{" "}
            and{" "}
            <a
              href="https://opendatacommons.org/licenses/dbcl/"
              target="_blank"
              rel="noopener noreferrer"
            >
              DbCL
            </a>
            ; product images licensed under{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY-SA
            </a>
            .
          </p>
        </div>
      )}
    </section>
  );
}

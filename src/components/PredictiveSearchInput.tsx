"use client";

import React, { useMemo, useState } from "react";

interface PredictiveSearchInputProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onSelectSuggestion?: (val: string) => void;
  placeholder?: string;
  suggestions: string[];
  nextWordMap: Record<string, string[]>;
  liveSuggestions?: string[];
  inputStyle?: React.CSSProperties;
}

export function PredictiveSearchInput({
  id,
  value,
  onChange,
  onSelectSuggestion,
  placeholder,
  suggestions,
  nextWordMap,
  liveSuggestions = [],
  inputStyle,
}: PredictiveSearchInputProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const normalized = value.trimStart().toLowerCase();

  // Merge local + live suggestions uniquely
  const matches = useMemo(() => {
    if (!normalized) return [];
    const combined = Array.from(new Set([...liveSuggestions, ...suggestions]));
    const startsWith = combined.filter((s) =>
      s.toLowerCase().startsWith(normalized)
    );
    const includes = combined.filter(
      (s) =>
        !s.toLowerCase().startsWith(normalized) &&
        s.toLowerCase().includes(normalized)
    );
    return [...startsWith, ...includes].slice(0, 7);
  }, [normalized, suggestions, liveSuggestions]);

  // Build the inline ghost-text completion shown behind the user's cursor.
  // Only shown once the user types at least 2 characters and a suggestion starts with it.
  const inlinePrediction = useMemo(() => {
    if (!value || value.length < 2) return "";
    const lower = value.toLowerCase();
    const top = matches.find((m) => m.toLowerCase().startsWith(lower));
    if (!top || top.length <= value.length) return "";
    return value + top.slice(value.length);
  }, [value, matches]);

  // Suggest likely next words based on the last word typed plus phrase continuations.
  // Deduplicates case-insensitively so e.g. "ring" and "Ring" never appear twice.
  const nextWords = useMemo(() => {
    const trimmed = value.trim().toLowerCase();
    if (!trimmed) return [];
    const parts = trimmed.split(/\s+/);
    const lastWord = parts[parts.length - 1] ?? "";
    const direct = nextWordMap[lastWord] ?? [];

    // Also infer next words from matching phrases (case-insensitive dedupe)
    const seenLower = new Set<string>(direct.map((w) => w.toLowerCase()));
    const inferred: string[] = [...direct];
    for (const s of suggestions) {
      const lower = s.toLowerCase();
      if (lower.startsWith(trimmed + " ")) {
        const rest = s.slice(trimmed.length + 1).trim();
        const nextTok = rest.split(/\s+/)[0];
        if (nextTok && !seenLower.has(nextTok.toLowerCase())) {
          seenLower.add(nextTok.toLowerCase());
          inferred.push(nextTok);
        }
      }
    }
    return inferred.slice(0, 5);
  }, [value, nextWordMap, suggestions]);

  const applyValue = (nextVal: string, submitImmediately = false) => {
    onChange(nextVal);
    setActiveIndex(-1);
    if (submitImmediately) {
      setOpen(false);
      onSelectSuggestion?.(nextVal);
    }
  };

  const acceptNextWord = (word: string) => {
    const base = value.trimEnd();
    const nextVal = base ? `${base} ${word}` : word;
    applyValue(nextVal, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Tab or ArrowRight at end accepts inline prediction
    if (
      (e.key === "Tab" || e.key === "ArrowRight") &&
      inlinePrediction &&
      e.currentTarget.selectionStart === value.length
    ) {
      e.preventDefault();
      applyValue(inlinePrediction, false);
      return;
    }

    if (!open || matches.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (e.key === "Enter" && activeIndex >= 0 && matches[activeIndex]) {
      e.preventDefault();
      applyValue(matches[activeIndex], true);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const showDropdown = open && (matches.length > 0 || nextWords.length > 0);

  return (
    <div style={{ position: "relative", flex: "1 1 260px", ...inputStyle }}>
      <div style={{ position: "relative" }}>
        {inlinePrediction && (
          <input
            type="text"
            readOnly
            tabIndex={-1}
            aria-hidden="true"
            className="input"
            value={inlinePrediction}
            style={{
              position: "absolute",
              inset: 0,
              color: "var(--color-text-subtle)",
              background: "var(--color-surface)",
              pointerEvents: "none",
            }}
          />
        )}
        <input
          id={id}
          type="text"
          className="input"
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="both"
          aria-controls={`${id}-listbox`}
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          style={{
            position: "relative",
            background: inlinePrediction ? "transparent" : "var(--color-surface)",
          }}
        />
        {inlinePrediction && (
          <span
            className="small muted"
            style={{
              position: "absolute",
              right: "0.6rem",
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
              fontSize: "0.72rem",
              background: "var(--color-surface-subtle)",
              padding: "0.1rem 0.35rem",
              borderRadius: "4px",
              border: "1px solid var(--color-border)",
            }}
          >
            Tab
          </span>
        )}
      </div>

      {showDropdown && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 30,
            background: "var(--color-surface)",
            border: "1px solid var(--color-border-strong)",
            borderRadius: "var(--radius-sm)",
            boxShadow: "var(--shadow-md)",
            overflow: "hidden",
          }}
        >
          {nextWords.length > 0 && (
            <div
              style={{
                padding: "0.45rem 0.65rem",
                borderBottom: "1px solid var(--color-border)",
                background: "var(--color-surface-subtle)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <span className="small muted" style={{ fontSize: "0.75rem" }}>
                Next word:
              </span>
              {nextWords.map((nw) => (
                <button
                  key={nw}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    acceptNextWord(nw);
                  }}
                  className="badge badge-accent"
                  style={{ cursor: "pointer" }}
                >
                  + {nw}
                </button>
              ))}
            </div>
          )}

          {matches.map((item, idx) => (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={idx === activeIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                applyValue(item, true);
              }}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "0.55rem 0.75rem",
                border: "none",
                borderBottom:
                  idx < matches.length - 1
                    ? "1px solid var(--color-border)"
                    : "none",
                background:
                  idx === activeIndex
                    ? "var(--color-accent-soft)"
                    : "var(--color-surface)",
                color: "var(--color-text)",
                cursor: "pointer",
                fontSize: "0.92rem",
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

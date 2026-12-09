"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="container section">
      <div className="prose-container card">
        <h1>Something went wrong</h1>
        <p className="muted">
          An unexpected error occurred while loading this page. Please try again
          or return to the homepage.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button type="button" onClick={reset} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-secondary">
            Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}

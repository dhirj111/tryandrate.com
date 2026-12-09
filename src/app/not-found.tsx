import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container section">
      <div className="prose-container card">
        <p className="badge" style={{ marginBottom: "0.75rem" }}>
          404 &middot; Page not found
        </p>
        <h1>We could not find that page</h1>
        <p className="muted">
          The page you requested may have been moved, renamed, or is not
          available. You can return to the homepage or jump directly to one of
          our tools.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <Link href="/" className="btn btn-primary">
            Back to homepage
          </Link>
          <Link href="/food-ingredients-checker" className="btn btn-secondary">
            Food Ingredients Checker
          </Link>
          <Link href="/pc-game-finder" className="btn btn-secondary">
            PC Game Finder
          </Link>
        </div>
      </div>
    </div>
  );
}

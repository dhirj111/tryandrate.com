export default function Loading() {
  return (
    <div className="container section" aria-busy="true" aria-live="polite">
      <div className="card" style={{ maxWidth: "740px", margin: "0 auto" }}>
        <p className="muted" style={{ margin: 0 }}>
          Loading content...
        </p>
      </div>
    </div>
  );
}

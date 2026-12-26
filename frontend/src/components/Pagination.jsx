export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1 && page <= 1) return null;

  function go(next) {
    onChange(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-4">
      <button className="btn-ghost disabled:opacity-40" disabled={page <= 1} onClick={() => go(Math.min(page - 1, pages))}>
        ← Previous
      </button>
      <span className="text-sm text-muted">Page {page} of {pages}</span>
      <button className="btn-ghost disabled:opacity-40" disabled={page >= pages} onClick={() => go(page + 1)}>
        Next →
      </button>
    </nav>
  );
}
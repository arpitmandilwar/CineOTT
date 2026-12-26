import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import PosterImage from "./PosterImage.jsx";
import { apiGet } from "../services/api.js";

export default function SearchBar({ className = "" }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const current = pathname === "/search" ? params.get("q") || "" : "";
  const [value, setValue] = useState(current);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState({ query: "", items: [], error: false });
  const input = useRef(null);
  const navigate = useNavigate();
  const query = value.trim();

  useEffect(() => {
    setValue(current);
    setOpen(false);
  }, [current, pathname]);

  // Debounce: ask the server only after typing pauses for 300 ms
  useEffect(() => {
    if (!open || query.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      apiGet(`/titles/suggest?q=${encodeURIComponent(query)}`, controller.signal)
        .then((body) => setResult({ query, items: body.data, error: false }))
        .catch((error) => error.name !== "AbortError" && setResult({ query, items: [], error: true }));
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const loading = result.query !== query;

  function submit(e) {
    e.preventDefault();
    if (!query) return;
    setOpen(false);
    input.current.blur();
    navigate(`/search?q=${encodeURIComponent(query)}`);
  }

  function clear() {
    setValue("");
    input.current.focus();
    if (current) {
      const next = new URLSearchParams(params);
      next.delete("q");
      next.delete("page");
      navigate(`/search?${next}`);
    }
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className={`relative ${className}`}
    >
      <input
        ref={input}
        type="search"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        maxLength={100}
        autoComplete="off"
        placeholder="Search titles, actors…"
        aria-label="Search by title, actor, director, genre, language or platform"
        className="w-full rounded-full border border-line bg-surface py-2 pl-4 pr-9 text-sm outline-none focus:border-gold [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button type="button" onClick={clear} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 px-1 text-muted hover:text-white">
          ✕
        </button>
      )}
      {open && query.length >= 2 && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="absolute right-0 top-full z-40 mt-2 w-full min-w-64 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        >
          {loading && <p className="p-3 text-sm text-muted" role="status">Searching…</p>}
          {!loading && result.error && <p className="p-3 text-sm text-muted">Could not load suggestions.</p>}
          {!loading && !result.error && result.items.length === 0 && <p className="p-3 text-sm text-muted">No results.</p>}
          {!loading && result.items.map((t) => (
            <Link key={t._id} to={`/title/${t.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 p-2 hover:bg-white/10">
              <PosterImage src={t.posterUrl} alt="" className="h-12 w-8 shrink-0 overflow-hidden rounded text-[0px]" />
              <span className="min-w-0 text-sm">
                <span className="block truncate">{t.title}</span>
                <span className="text-xs text-muted">
                  {[t.type === "movie" ? "Movie" : "Web Series", t.releaseYear].filter(Boolean).join(" · ")}
                </span>
              </span>
            </Link>
          ))}
          <button type="submit" className="w-full border-t border-line p-3 text-left text-sm text-gold hover:bg-white/10">
            See all results for “{query}”
          </button>
        </div>
      )}
    </form>
  );
}
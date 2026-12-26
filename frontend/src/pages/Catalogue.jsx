import { useSearchParams } from "react-router-dom";
import TitleRow from "../components/TitleRow.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import Skeletons from "../components/Skeletons.jsx";
import useFetch from "../hooks/useFetch.js";

const KEYS = ["q", "type", "genre", "year", "language", "country", "platform", "rating", "sort", "page"];
const SORTS = [
  ["latest", "Latest added"],
  ["oldest", "Oldest added"],
  ["release_desc", "Latest release"],
  ["release_asc", "Oldest release"],
  ["rating_desc", "Highest rated"],
  ["rating_asc", "Lowest rated"],
  ["title", "Alphabetical (A–Z)"],
];

function Select({ label, value, onChange, options, all }) {
  // keep the value from the address bar visible even if it is not in the list
  const missing = value && !options.some(([v]) => v.toLowerCase() === value.toLowerCase());
  const match = options.find(([v]) => v.toLowerCase() === value.toLowerCase());

  return (
    <label className="text-xs text-muted">
      {label}
      <select
        value={match ? match[0] : value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-white outline-none focus:border-gold"
      >
        {all && <option value="">{all}</option>}
        {missing && <option value={value}>{value}</option>}
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </label>
  );
}

// Used by /movies, /series and /search. Filters live in the address bar.
export default function Catalogue({ type }) {
  const [params, setParams] = useSearchParams();
  const query = new URLSearchParams();
  for (const key of KEYS) if (params.get(key)) query.set(key, params.get(key));
  if (type) query.set("type", type);
  if (Number(query.get("rating")) > 5) query.delete("rating"); // old bookmark from the 10-point scale

  const { data, error, loading, retry } = useFetch(`/titles?${query}`);
  const options = useFetch("/titles/options").data?.data;

  const q = query.get("q");
  const heading = type ? (type === "movie" ? "Movies" : "Web Series") : q ? `Results for “${q}”` : "Search";
  const pairs = (list = []) => list.map((v) => [String(v), String(v)]);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key !== "page" });
  }

  const select = (key, label, list, all) => (
    <Select label={label} value={params.get(key) || ""} onChange={(v) => update(key, v)} options={list} all={all} />
  );
  const filtered = KEYS.some((k) => !["q", "page", "sort"].includes(k) && params.get(k) && !(type && k === "type"));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="break-words text-3xl font-extrabold sm:text-4xl">{heading}</h1>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {!type && select("type", "Type", [["movie", "Movie"], ["series", "Web Series"]], "All types")}
        {select("genre", "Genre", pairs(options?.genres), "All genres")}
        {select("year", "Release year", pairs(options?.years), "All years")}
        {select("language", "Language", pairs(options?.languages), "All languages")}
        {select("country", "Country", pairs(options?.countries), "All countries")}
        {select("platform", "OTT platform", pairs(options?.platforms), "All platforms")}
        <Select
          label="CineOTT Rating (out of 5)"
          value={query.get("rating") || ""}
          onChange={(v) => update("rating", v)}
          options={[4.5, 4, 3.5, 3, 2].map((n) => [String(n), `${n} and above`])}
          all="Any rating"
        />
        {select("sort", "Sort by", SORTS)}
      </div>
      <button
        className="btn-ghost mt-4 disabled:opacity-40"
        disabled={!filtered && !params.get("sort")}
        onClick={() => setParams(q ? { q } : {}, { replace: true })}
      >
        Reset Filters
      </button>

      {loading && (
        <div role="status">
          <p className="mt-6 text-sm text-muted">Loading…</p>
          <Skeletons />
        </div>
      )}
      {error && <StatusMessage message={error} onRetry={retry} />}
      {data && (
        <>
          {data.data.length ? (
            <TitleRow heading={`${data.total} ${data.total === 1 ? "title" : "titles"}`} titles={data.data} />
          ) : (
            <StatusMessage message={q || filtered ? "No results. Try another search or reset the filters." : "Nothing here yet."} />
          )}
          <Pagination page={data.page} pages={data.pages} onChange={(n) => update("page", n > 1 ? String(n) : "")} />
        </>
      )}
    </div>
  );
}
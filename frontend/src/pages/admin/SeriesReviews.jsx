import { useState } from "react";
import { RECOMMENDATIONS, hasValue } from "../../utils/reviews.js";

const rated = (value) => (hasValue(value) ? `${value}/5` : "needs all seven ratings");

// Admin view of one web series: its season reviews and any older whole-series review
export default function SeriesReviews({ title, seasons, older, overall, busy, run, onEdit, onClose }) {
  const next = Math.min(100, Math.max(0, ...seasons.map((s) => s.season)) + 1);
  const [newSeason, setNewSeason] = useState("");
  const [target, setTarget] = useState("1");
  const [message, setMessage] = useState("");
  const base = `/admin/titles/${title._id}`;
  const exists = (n) => seasons.some((s) => s.season === n);
  const valid = (n) => Number.isInteger(n) && n >= 1 && n <= 100;

  function add(event) {
    event.preventDefault();
    const n = Number(newSeason || next);
    if (!valid(n)) return setMessage("Season number must be a whole number from 1 to 100.");
    if (exists(n)) return setMessage(`Season ${n} already has a review. Use its Edit button.`);
    onEdit(n);
  }

  function assign(event) {
    event.preventDefault();
    const n = Number(target);
    if (!valid(n)) return setMessage("Season number must be a whole number from 1 to 100.");
    if (exists(n)) return setMessage(`Season ${n} already has a review, so it cannot be assigned there.`);
    setMessage("");
    if (window.confirm(`Assign the earlier review of "${title.title}" to Season ${n}?`)) {
      run("POST", `${base}/review/assign`, { season: n });
    }
  }

  const actions = (path, review, name, edit) => {
    const published = review.status === "published";
    return (
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <button onClick={edit} className="text-gold">Edit / Preview {name}</button>
        <button disabled={busy} onClick={() => run("PATCH", `${path}/${published ? "unpublish" : "publish"}`)} className="disabled:opacity-50">
          {published ? "Unpublish" : "Publish"} {name}
        </button>
        <button disabled={busy} onClick={() => window.confirm(`Delete the ${name} review of "${title.title}"?`) && run("DELETE", path)} className="text-flame disabled:opacity-50">
          Delete {name}
        </button>
      </div>
    );
  };

  const details = (review) => (
    <p className="text-sm text-muted">
      {review.status === "published" ? "Published" : "Draft"}
      {review.recommendation && ` · ${RECOMMENDATIONS[review.recommendation]}`}
    </p>
  );

  const input = "w-24 rounded-xl border border-line bg-surface px-3 py-2 scheme-dark";

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 text-2xl font-bold wrap-anywhere">{title.title}: season reviews</h2>
        <button onClick={onClose} className="text-sm text-muted">Back to all reviews</button>
      </div>
      <p className="mt-2 font-semibold text-gold">
        Overall Series CineOTT Rating: {hasValue(overall) ? `${overall}/5` : "Not rated yet"}
      </p>
      {title.status === "draft" && <p className="text-xs text-flame">Title is a draft, so its reviews stay private.</p>}
      {message && <p role="alert" className="mt-3 text-flame">{message}</p>}

      <form onSubmit={add} className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-sm text-muted">
          New season number
          <input type="number" min="1" max="100" step="1" value={newSeason} placeholder={String(next)} onChange={(e) => setNewSeason(e.target.value)} className={`mt-1 block ${input}`} />
        </label>
        <button className="btn-primary">Add season review</button>
      </form>

      {seasons.length === 0 && <p className="mt-6 text-muted">No season reviews yet.</p>}
      <ul className="mt-6 grid gap-4 xl:grid-cols-2">
        {seasons.map((s) => (
          <li key={s.season} className="min-w-0 rounded-2xl border border-line bg-surface p-4">
            <p className="font-semibold">Season {s.season}</p>
            {details(s)}
            <p className="text-sm text-gold">Season {s.season} CineOTT Rating: {rated(s.rating)}</p>
            {actions(`${base}/seasons/${s.season}`, s, `Season ${s.season}`, () => onEdit(s.season))}
          </li>
        ))}
      </ul>

      {older && (
        <div className="mt-8 rounded-2xl border border-gold/40 bg-surface p-4">
          <p className="font-semibold">Earlier whole-series review (not assigned to a season)</p>
          {details(older)}
          <p className="text-sm text-gold">CineOTT Rating: {rated(older.rating)}</p>
          {actions(`${base}/review`, older, "earlier", () => onEdit("older"))}
          <form onSubmit={assign} className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4">
            <label className="text-sm text-muted">
              Assign to season
              <input type="number" min="1" max="100" step="1" value={target} onChange={(e) => setTarget(e.target.value)} className={`mt-1 block ${input}`} />
            </label>
            <button disabled={busy} className="btn-ghost disabled:opacity-50">Assign</button>
          </form>
        </div>
      )}
    </div>
  );
}
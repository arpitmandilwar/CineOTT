import { useState } from "react";
import PosterImage from "../../components/PosterImage.jsx";
import ReviewView from "../../components/ReviewView.jsx";
import { apiSend } from "../../services/api.js";
import { CATEGORIES, RECOMMENDATIONS, cineottRating, hasValue, validScore } from "../../utils/reviews.js";

const field = "mt-1 w-full rounded-xl border border-line bg-ink px-3 py-2 outline-none scheme-dark focus:border-gold";
const lines = (text) => text.split("\n").map((v) => v.trim()).filter(Boolean);

function toForm(review) {
  return {
    ratings: Object.fromEntries(CATEGORIES.map(([key]) => [key, String(review?.ratings?.[key] ?? "")])),
    positives: (review?.positives || []).join("\n"),
    negatives: (review?.negatives || []).join("\n"),
    recommendation: review?.recommendation || "",
    hasSpoilers: review?.hasSpoilers || false,
    language: review?.language || "en",
  };
}

// "season" is set for a web-series season review, empty for a movie or older series review
export default function ReviewEditor({ title, review, season, overall, onDone, onCancel }) {
  const [form, setForm] = useState(() => toForm(review));
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rating = cineottRating(form.ratings);
  const live = review?.status === "published";
  const ratingName = season ? `Season ${season} CineOTT Rating` : "CineOTT Rating";
  const what = season
    ? `Season ${season} review`
    : title.type === "series" ? "earlier whole-series review" : "review";

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setScore = (key, value) => setForm((f) => ({ ...f, ratings: { ...f.ratings, [key]: value } }));
  const payload = () => ({ ...form, positives: lines(form.positives), negatives: lines(form.negatives) });

  async function save(status) {
    if (!Object.values(form.ratings).every(validScore)) {
      return setError("Ratings must be from 0 to 5, with at most two decimals.");
    }
    if (status === "published" && rating === null) {
      return setError("Fill all seven category ratings to publish.");
    }
    setError("");
    setBusy(true);
    try {
      const base = `/admin/titles/${title._id}`;
      const body = { ...payload(), status };
      if (!season) await apiSend(review ? "PUT" : "POST", `${base}/review`, body);
      else if (review) await apiSend("PUT", `${base}/seasons/${season}`, body);
      else await apiSend("POST", `${base}/seasons`, { ...body, season });
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 text-2xl font-bold wrap-anywhere">
          {review ? "Edit" : "New"} {what}: {title.title}
        </h2>
        <div className="flex gap-4 text-sm">
          <button type="button" onClick={() => setPreview(!preview)} className="text-gold">
            {preview ? "Back to editing" : "Preview"}
          </button>
          <button type="button" onClick={onCancel} className="text-muted">Close</button>
        </div>
      </div>

      {preview ? (
        <div>
          {title.backdropUrl && <PosterImage src={title.backdropUrl} alt="" className="mt-5 h-48 w-full rounded-2xl opacity-60" />}
          <div className="mt-5 flex gap-4">
            <PosterImage src={title.posterUrl} alt={`${title.title} poster`} className="aspect-[2/3] w-28 rounded-xl" />
            <div>
              <p className="text-2xl font-bold">{title.title}</p>
              <p className="text-sm text-muted">{[title.releaseYear, title.genres?.join(", ")].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          <ReviewView review={{ ...payload(), rating }} label={ratingName} />
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <label className="block text-sm text-muted">
            Review language
            <select value={form.language} onChange={(e) => set("language", e.target.value)} className={field}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </label>
          <fieldset>
            <legend className="font-bold">Category ratings (0 to 5)</legend>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map(([key, label]) => (
                <label key={key} className="block text-sm text-muted">
                  {label}
                  <input type="number" min="0" max="5" step="0.01" inputMode="decimal" value={form.ratings[key]} onChange={(e) => setScore(key, e.target.value)} className={field} />
                </label>
              ))}
            </div>
          </fieldset>

          <div aria-live="polite" className="rounded-2xl border border-gold/40 bg-surface p-4">
            <p className="text-xl font-bold text-gold">
              {ratingName}: {hasValue(rating) ? `${rating}/5` : "–"}
            </p>
            <p className="text-xs text-muted">
              {hasValue(rating) ? "Calculated from the seven ratings." : "Fill all seven ratings (0 to 5) to calculate it."}
            </p>
            {season && (
              <p className="mt-3 border-t border-line pt-3 font-semibold">
                Overall Series CineOTT Rating: {hasValue(overall) ? `${overall}/5` : "Not rated yet"}
                <span className="block text-xs font-normal text-muted">
                  From published seasons as saved now. It updates after you save.
                </span>
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[["positives", "Positive points"], ["negatives", "Negative points"]].map(([key, label]) => (
              <label key={key} className="block text-sm text-muted">
                {label} (one per line)
                <textarea rows={5} value={form[key]} onChange={(e) => set(key, e.target.value)} className={field} />
              </label>
            ))}
          </div>

          <label className="block text-sm text-muted">
            Recommendation
            <select value={form.recommendation} onChange={(e) => set("recommendation", e.target.value)} className={field}>
              <option value="">Not selected</option>
              {Object.entries(RECOMMENDATIONS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.hasSpoilers} onChange={(e) => set("hasSpoilers", e.target.checked)} />
            This review contains spoilers
          </label>
        </div>
      )}

      {error && <p role="alert" className="mt-5 text-flame">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => save("draft")} className="btn-ghost disabled:opacity-50">
          {live ? "Unpublish and save draft" : "Save draft"}
        </button>
        <button type="button" disabled={busy} onClick={() => save("published")} className="btn-primary disabled:opacity-50">
          {live ? "Save changes" : "Publish"}
        </button>
      </div>
    </div>
  );
}
import { useState } from "react";
import PosterImage from "../../components/PosterImage.jsx";
import StatusMessage from "../../components/StatusMessage.jsx";
import useFetch from "../../hooks/useFetch.js";
import { apiSend } from "../../services/api.js";
import { RECOMMENDATIONS, hasValue } from "../../utils/reviews.js";
import ReviewEditor from "./ReviewEditor.jsx";
import SeriesReviews from "./SeriesReviews.jsx";

export default function Reviews() {
  const titles = useFetch("/admin/titles");
  const reviews = useFetch("/admin/reviews");
  const [selectedId, setSelectedId] = useState(""); // title being worked on
  const [season, setSeason] = useState(null); // series only: season number or "older"
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const error = titles.error || reviews.error;
  const ready = titles.data && reviews.data;
  const allTitles = titles.data?.data || [];
  const allReviews = reviews.data?.data || []; // movies and older series reviews
  const allSeasons = reviews.data?.seasons || [];
  const overall = reviews.data?.overall || {};
  const reviewFor = (id) => allReviews.find((r) => r.title === id);
  const seasonsFor = (id) => allSeasons.filter((s) => s.title === id);

  const selected = allTitles.find((t) => t._id === selectedId);
  const series = selected?.type === "series";
  const editing = selected && (!series || season !== null);
  const seasonNumber = typeof season === "number" ? season : undefined;
  const editorReview = seasonNumber
    ? seasonsFor(selectedId).find((s) => s.season === seasonNumber)
    : reviewFor(selectedId);

  const seriesList = allTitles.filter((t) => t.type === "series" && (seasonsFor(t._id).length || reviewFor(t._id)));

  function open(id) {
    setSelectedId(id);
    setSeason(null);
    setActionError("");
  }

  async function run(method, path, body) {
    setBusy(true);
    setActionError("");
    try {
      await apiSend(method, path, body);
      reviews.retry();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // closing the editor goes back to the season list for a series
  function closeEditor() {
    if (series) setSeason(null);
    else setSelectedId("");
  }

  function done() {
    closeEditor();
    reviews.retry();
  }

  return (
    <>
      <h1 className="text-3xl font-extrabold">Manage Reviews</h1>
      {error && <StatusMessage message={error} onRetry={() => { titles.retry(); reviews.retry(); }} />}
      {!ready && !error && <div className="skeleton mt-8 h-24" />}

      {ready && editing && (
        <ReviewEditor
          key={`${selected._id}-${season}`}
          title={selected}
          season={seasonNumber}
          overall={overall[selected._id]}
          review={editorReview}
          onDone={done}
          onCancel={closeEditor}
        />
      )}

      {ready && series && !editing && (
        <>
          {actionError && <p role="alert" className="mt-4 text-flame">{actionError}</p>}
          <SeriesReviews
            key={selected._id}
            title={selected}
            seasons={seasonsFor(selected._id)}
            older={reviewFor(selected._id)}
            overall={overall[selected._id]}
            busy={busy}
            run={run}
            onEdit={setSeason}
            onClose={() => open("")}
          />
        </>
      )}

      {ready && !selected && (
        <>
          <label className="mt-6 block max-w-md text-sm text-muted">
            Review a movie, or choose a web series to manage its seasons
            <select value="" onChange={(e) => open(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 scheme-dark">
              <option value="" disabled>Select a movie or web series</option>
              {allTitles.filter((t) => t.type === "series" || !reviewFor(t._id)).map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title} ({t.type === "movie" ? "Movie" : "Web Series"})
                </option>
              ))}
            </select>
          </label>

          {actionError && <p role="alert" className="mt-4 text-flame">{actionError}</p>}
          {allReviews.length === 0 && allSeasons.length === 0 && <p className="mt-8 text-muted">No reviews yet.</p>}

          <ul className="mt-8 grid gap-4 xl:grid-cols-2">
            {allReviews.map((review) => {
              const title = allTitles.find((t) => t._id === review.title);
              if (!title || title.type === "series") return null;
              const published = review.status === "published";
              const base = `/admin/titles/${title._id}/review`;
              return (
                <li key={review._id} className="flex min-w-0 gap-4 rounded-2xl border border-line bg-surface p-4">
                  <PosterImage src={title.posterUrl} alt={`${title.title} poster`} className="aspect-[2/3] w-20 shrink-0 self-start rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold wrap-anywhere">{title.title}</p>
                    <p className="text-sm text-muted">
                      {published ? "Published" : "Draft"}
                      {review.recommendation && ` · ${RECOMMENDATIONS[review.recommendation]}`}
                    </p>
                    <p className="text-sm text-gold">
                      CineOTT Rating: {hasValue(review.rating) ? `${review.rating}/5` : "needs all seven ratings"}
                    </p>
                    {title.status === "draft" && <p className="text-xs text-flame">Title is a draft, so this stays private.</p>}
                    <div className="mt-3 flex flex-wrap gap-4 text-sm">
                      <button onClick={() => open(title._id)} className="text-gold">Edit / Preview</button>
                      <button disabled={busy} onClick={() => run("PATCH", `${base}/${published ? "unpublish" : "publish"}`)} className="disabled:opacity-50">
                        {published ? "Unpublish" : "Publish"}
                      </button>
                      <button disabled={busy} onClick={() => window.confirm(`Delete the review of "${title.title}"?`) && run("DELETE", base)} className="text-flame disabled:opacity-50">
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
            {seriesList.map((title) => (
              <li key={title._id} className="flex min-w-0 gap-4 rounded-2xl border border-line bg-surface p-4">
                <PosterImage src={title.posterUrl} alt={`${title.title} poster`} className="aspect-[2/3] w-20 shrink-0 self-start rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold wrap-anywhere">{title.title}</p>
                  <p className="text-sm text-muted">
                    Web Series · {seasonsFor(title._id).length} season review(s)
                    {reviewFor(title._id) && " · 1 earlier review to assign"}
                  </p>
                  <p className="text-sm text-gold">
                    Overall Series CineOTT Rating: {hasValue(overall[title._id]) ? `${overall[title._id]}/5` : "Not rated yet"}
                  </p>
                  {title.status === "draft" && <p className="text-xs text-flame">Title is a draft, so this stays private.</p>}
                  <button onClick={() => open(title._id)} className="mt-3 text-sm text-gold">Manage seasons</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
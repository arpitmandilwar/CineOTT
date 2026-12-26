import { useState } from "react";
import { CATEGORIES, RECOMMENDATIONS, LANGUAGES, hasValue } from "../utils/reviews.js";

const card = "rounded-2xl border border-line bg-surface p-5 sm:p-6";

function Points({ heading, points, mark, color }) {
  if (!points?.length) return null;
  return (
    <div className={`${card} min-w-0`}>
      <h3 className={`font-bold ${color}`}>{heading}</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {points.map((point, i) => (
          <li key={i} className="flex gap-2 break-words">
            <span className={color}>{mark}</span>
            <span className="min-w-0 wrap-anywhere">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ReviewView({ review, label = "CineOTT Rating" }) {
  const [revealed, setRevealed] = useState(false);
  const hidden = review.hasSpoilers && !revealed;
  const hasPoints = review.positives?.length > 0 || review.negatives?.length > 0;
  const scores = CATEGORIES.filter(([key]) => hasValue(review.ratings?.[key]));

  return (
    <section aria-label={label} className="mt-12 space-y-5">
      <div className={`${card} flex flex-wrap items-center gap-6`}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">{label}</p>
          {hasValue(review.rating) ? (
            <p className="font-display text-5xl font-extrabold text-gold">
              {review.rating}
              <span className="text-lg text-muted">/5</span>
            </p>
          ) : (
            <p className="mt-1 text-xl font-bold text-muted">Not rated yet</p>
          )}
        </div>
        {review.recommendation && (
          <span className="rounded-full border border-flame px-4 py-2 font-semibold text-flame">
            {RECOMMENDATIONS[review.recommendation]}
          </span>
        )}
        <p className="text-sm text-muted">Review language: {LANGUAGES[review.language] || "English"}</p>
      </div>

      {scores.length > 0 && (
        <ul className={`${card} grid gap-4 sm:grid-cols-2`}>
          {scores.map(([key, label]) => (
            <li key={key}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{label}</span>
                <span className="text-gold">{review.ratings[key]}</span>
              </div>
              <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={5} aria-valuenow={Number(review.ratings[key])} className="h-2 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-gradient-to-r from-flame to-gold" style={{ width: `${Number(review.ratings[key]) * 20}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {review.hasSpoilers && (
        <div role="alert" className="rounded-2xl border border-flame bg-flame/10 p-5">
          <p className="font-bold text-flame">⚠ Spoiler warning</p>
          <p className="mt-1 text-sm">This review reveals details of the story.</p>
          {hasPoints && (
            <button type="button" onClick={() => setRevealed(!revealed)} aria-expanded={revealed} className="btn-primary mt-4">
              {revealed ? "Hide Spoilers" : "Reveal Spoilers"}
            </button>
          )}
        </div>
      )}

      {!hidden && hasPoints && (
        <div lang={review.language || "en"} className="grid items-start gap-5 md:grid-cols-2">
          <Points heading="Positive points" points={review.positives} mark="+" color="text-gold" />
          <Points heading="Negative points" points={review.negatives} mark="−" color="text-flame" />
        </div>
      )}
    </section>
  );
}
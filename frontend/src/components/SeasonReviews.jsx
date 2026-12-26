import { useState } from "react";
import ReviewView from "./ReviewView.jsx";
import { hasValue } from "../utils/reviews.js";

// Public review area of a web series: overall rating, season selector, season review
export default function SeasonReviews({ overall, seasons, older }) {
  const [selected, setSelected] = useState(seasons[0]?.season);
  const current = seasons.find((s) => s.season === selected) || seasons[0];

  return (
    <>
      {current && (
        <section aria-label="Season reviews" className="mt-12">
          <div className="rounded-2xl border border-gold/40 bg-surface p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">Overall Series CineOTT Rating</p>
            {hasValue(overall) ? (
              <p className="font-display text-5xl font-extrabold text-gold">
                {overall}
                <span className="text-lg text-muted">/5</span>
              </p>
            ) : (
              <p className="mt-1 text-xl font-bold text-muted">Not rated yet</p>
            )}
            <p className="mt-1 text-sm text-muted">
              Average of {seasons.length} reviewed {seasons.length === 1 ? "season" : "seasons"}
            </p>
          </div>

          <div role="group" aria-label="Choose a season" className="mt-5 flex flex-wrap gap-3">
            {seasons.map((s) => (
              <button
                key={s.season}
                type="button"
                onClick={() => setSelected(s.season)}
                aria-pressed={s.season === current.season}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                  s.season === current.season ? "border-gold bg-gold text-ink" : "border-line hover:border-gold"
                }`}
              >
                Season {s.season} · {hasValue(s.rating) ? `${s.rating}/5` : "Not rated"}
              </button>
            ))}
          </div>

          {/* the key resets "Reveal Spoilers" when the season changes */}
          <ReviewView key={current.season} review={current} label={`Season ${current.season} CineOTT Rating`} />
        </section>
      )}

      {older && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold">Earlier whole-series review</h2>
          <p className="mt-1 text-sm text-muted">Not linked to a season, so it is not part of the overall series rating.</p>
          <ReviewView review={older} />
        </div>
      )}
    </>
  );
}
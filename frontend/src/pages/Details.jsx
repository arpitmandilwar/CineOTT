import { useEffect } from "react";
import { useParams } from "react-router-dom";
import PosterImage from "../components/PosterImage.jsx";
import Trailer from "../components/Trailer.jsx";
import ReviewView from "../components/ReviewView.jsx";
import SeasonReviews from "../components/SeasonReviews.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import Skeletons from "../components/Skeletons.jsx";
import useFetch from "../hooks/useFetch.js";
import useWatchlist from "../hooks/useWatchlist.js";
import useSeo from "../hooks/useSeo.js";
import RelatedTitles from "../components/RelatedTitles.jsx";

export default function Details() {
  const { slug } = useParams();
  const { slugs, toggle } = useWatchlist();
  const { data, error, loading, retry } = useFetch(`/titles/${encodeURIComponent(slug)}`);

  useEffect(() => {
    window.scrollTo(0, 0); // braces matter: an effect must not return this value
  }, [slug]);
  const errorTitle = error === "Title not found" ? error : "Something went wrong";
  useSeo(error ? { title: `${errorTitle} | CineOTT`, noindex: true } : data?.data.seo);

  if (loading || error || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4">
        {error ? <StatusMessage message={error} onRetry={retry} /> : <Skeletons />}
      </div>
    );
  }

  const t = data.data;
  const facts = [
    ["Original title", t.originalTitle],
    ["Release date", t.releaseDate && new Date(t.releaseDate).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "UTC" })],
    ["Language", t.language],
    ["Country", t.country],
    ["Director", t.director],
    ["Cast", t.cast?.join(", ")],
    ["Duration", t.duration && `${t.duration} min${t.type === "series" ? " per episode" : ""}`],
    ["Seasons", t.seasons],
    ["Episodes", t.episodes],
    ["Watch on", t.ottPlatforms?.join(", ")],
    ["Age rating", t.ageRating],
    ["Poster credit", t.posterAttribution],
    ["Image licence / source", t.imageSource],
  ].filter(([, value]) => value);

  return (
    <article className="animate-rise">
      {t.backdropUrl && <PosterImage src={t.backdropUrl} alt="" className="h-56 w-full opacity-50 sm:h-96" />}
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <div className="flex flex-col gap-8 md:flex-row">
          <PosterImage src={t.posterUrl} alt={`${t.title} poster`} className="aspect-[2/3] w-56 self-start rounded-2xl" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t.type === "movie" ? "Movie" : "Web Series"}</p>
            <h1 className="mt-2 text-3xl font-extrabold wrap-anywhere sm:text-5xl">{t.title}</h1>
            <p className="mt-3 text-muted">{[t.releaseYear, t.genres?.join(", ")].filter(Boolean).join(" · ")}</p>
            <p className="mt-2 text-sm text-gold">{t.rating != null
                ? `★ ${t.type === "series" ? "Overall Series " : ""}CineOTT Rating ${t.rating}/5`
                : "★ Not rated yet"}</p>
            <button onClick={() => toggle(t.slug)} aria-pressed={slugs.includes(t.slug)} className="btn-ghost mt-4">
              {slugs.includes(t.slug) ? "✓ In watchlist (remove)" : "+ Add to watchlist"}
            </button>
            <p className="mt-6 max-w-2xl leading-relaxed">{t.synopsis}</p>
            <dl className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {t.type === "series" ? (
          <SeasonReviews key={t.slug} overall={t.rating} seasons={t.seasonReviews || []} older={t.review} />
        ) : (
          t.review && <ReviewView key={t.slug} review={t.review} />
        )}
        {t.trailerUrl && (
          <section className="mt-12 max-w-3xl">
            <h2 className="mb-4 text-2xl font-bold">Trailer</h2>
            <Trailer url={t.trailerUrl} title={t.title} />
            <a href={t.trailerUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-gold hover:underline">
              Watch trailer on YouTube ↗
            </a>
          </section>
        )}
        <RelatedTitles key={`related-${t.slug}`} slug={t.slug} />
      </div>
    </article>
  );
}
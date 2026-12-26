import { Link } from "react-router-dom";
import PosterImage from "./PosterImage.jsx";
import useWatchlist from "../hooks/useWatchlist.js";

export default function TitleCard({ title }) {
  const { slugs, toggle } = useWatchlist();
  const saved = slugs.includes(title.slug);
  const label = saved ? `Remove ${title.title} from watchlist` : `Add ${title.title} to watchlist`;

  return (
    <div className="group animate-rise">
      <div className="relative transition duration-300 group-hover:-translate-y-2">
        <Link to={`/title/${title.slug}`} className="block">
          <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-line transition group-hover:border-gold/60 group-hover:shadow-2xl group-hover:shadow-flame/20">
            <PosterImage src={title.posterUrl} alt={`${title.title} poster`} className="size-full transition duration-500 group-hover:scale-105" />
            <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold">
              {title.type === "movie" ? "Movie" : "Web Series"}
            </span>
          </div>
          <h3 className="mt-3 line-clamp-1 font-semibold">{title.title}</h3>
          <p className="line-clamp-1 text-sm text-muted">
            {[title.releaseYear, title.genres?.join(", ")].filter(Boolean).join(" · ")}
          </p>
          <p className="text-xs text-gold">{title.rating != null ? `★ CineOTT Rating ${title.rating}/5` : "★ Not rated yet"}</p>
        </Link>
        <button
          type="button"
          onClick={() => toggle(title.slug)}
          aria-pressed={saved}
          aria-label={label}
          title={label}
          className={`absolute right-2 top-2 grid size-9 place-items-center rounded-full border text-lg font-bold transition ${
            saved ? "border-gold bg-gold text-ink" : "border-line bg-ink/80 hover:border-gold hover:text-gold"
          }`}
        >
          {saved ? "✓" : "+"}
        </button>
      </div>
    </div>
  );
}
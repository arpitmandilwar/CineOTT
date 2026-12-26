export default function RatingBadge({ rating }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-ink/80 px-2.5 py-1 text-xs font-semibold text-gold backdrop-blur"
      aria-label={`Rated ${rating.toFixed(1)} out of 10`}
    >
      ★ {rating.toFixed(1)}
    </span>
  );
}
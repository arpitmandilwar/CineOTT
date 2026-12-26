import Review from "../models/Review.js";
import SeasonReview from "../models/SeasonReview.js";
import { presentReview, reviewRating, seriesRating } from "./rating.js";

// title id -> CineOTT Rating, from published reviews only.
// Movies use their one review; web series use their published seasons.
export async function ratingMap(titles) {
  const ids = (type) => titles.filter((t) => t.type === type).map((t) => t._id);
  const published = (Model, type) =>
    Model.find({ title: { $in: ids(type) }, status: "published" }).select("title ratings ratingScale").lean();
  const [movies, seasons] = await Promise.all([published(Review, "movie"), published(SeasonReview, "series")]);

  const map = new Map(movies.map((r) => [String(r.title), reviewRating(r)]));
  const bySeries = new Map();
  for (const s of seasons) {
    const id = String(s.title);
    bySeries.set(id, [...(bySeries.get(id) || []), reviewRating(s)]);
  }
  for (const [id, values] of bySeries) map.set(id, seriesRating(values));
  return map;
}

// Everything the public may see about one title's reviews
export async function publicReviews(title) {
  const series = title.type === "series";
  const [whole, seasons] = await Promise.all([
    Review.findOne({ title: title._id, status: "published" }).lean(),
    series ? SeasonReview.find({ title: title._id, status: "published" }).sort({ season: 1 }).lean() : [],
  ]);

  // A series review that was copied to a season stays in the database but is hidden
  let review = whole && !(series && whole.assignedSeason) ? presentReview(whole) : null;
  const seasonReviews = seasons.map(presentReview);
  const rating = series ? seriesRating(seasonReviews.map((s) => s.rating)) : (review?.rating ?? null);
  if (series && review) review = { ...review, legacy: true };

  const dates = [review, ...seasonReviews].map((r) => r?.updatedAt).filter(Boolean).map((d) => new Date(d));
  return {
    review,
    seasonReviews,
    rating,
    reviewed: Boolean(review || seasonReviews.length),
    updatedAt: dates.length ? new Date(Math.max(...dates)) : null,
  };
}
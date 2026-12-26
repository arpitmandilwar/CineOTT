export const CATEGORIES = ["story", "acting", "direction", "cinematography", "music", "screenplay", "entertainment"];
export const SCALE = 5;

const isScore = (v) => typeof v === "number" && v >= 0 && v <= SCALE;

// The seven ratings of a saved review, always out of 5.
// Records without ratingScale = 5 were saved out of 10, so they are halved
// here when read. The database is not changed by this.
export function ratingsOf(doc) {
  const legacy = doc?.ratingScale !== SCALE;
  return Object.fromEntries(
    CATEGORIES.map((key) => {
      const v = doc?.ratings?.[key];
      if (typeof v !== "number") return [key, null];
      return [key, legacy ? Math.round(v * 50) / 100 : v];
    })
  );
}

// CineOTT Rating: equal-weight average of all seven (out of 5), one decimal.
// Returns null if any category is missing. A missing rating is never zero.
export function finalRating(ratings) {
  const values = CATEGORIES.map((key) => ratings?.[key]);
  if (!values.every(isScore)) return null;
  // add in whole hundredths to avoid floating-point rounding surprises
  const hundredths = values.reduce((sum, v) => sum + Math.round(v * 100), 0);
  return Math.round(hundredths / (values.length * 10)) / 10;
}

export const reviewRating = (doc) => (doc ? finalRating(ratingsOf(doc)) : null);

// Overall series rating: average of the season ratings (each already one decimal).
// Seasons without a rating are left out; a rating of 0 counts.
export function seriesRating(seasonRatings) {
  const rated = seasonRatings.filter(isScore);
  if (!rated.length) return null;
  const tenths = rated.reduce((sum, v) => sum + Math.round(v * 10), 0);
  return Math.round(tenths / rated.length) / 10;
}

// What the API sends out. Old fields stay in MongoDB but are not returned.
export function presentReview(doc) {
  if (!doc) return null;
  const r = doc.toObject ? doc.toObject() : doc;
  const { _id, title, season, positives, negatives, recommendation, hasSpoilers, language, status, updatedAt } = r;
  const ratings = ratingsOf(r);
  return {
    _id, title, season, ratings, positives, negatives, recommendation, hasSpoilers, language, status, updatedAt,
    rating: finalRating(ratings),
  };
}
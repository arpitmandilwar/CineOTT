import Title from "../models/Title.js";
import Review from "../models/Review.js";
import SeasonReview from "../models/SeasonReview.js";
import { publishErrors } from "../validators/reviewValidator.js";
import { presentReview, ratingsOf, seriesRating } from "../utils/rating.js";
import { checked, fail } from "../utils/reviewInput.js";

async function findReview(titleId) {
  const review = await Review.findOne({ title: titleId });
  if (!review) throw fail(404, "Review not found");
  if (review.assignedSeason) {
    throw fail(409, `This earlier review was moved to Season ${review.assignedSeason}. Edit that season instead.`);
  }
  return review;
}

// data: movie reviews and unassigned older series reviews
// seasons: season reviews; overall: series id -> overall rating (published seasons)
export async function listReviews(req, res) {
  const [whole, seasonDocs] = await Promise.all([
    Review.find().lean(),
    SeasonReview.find().sort({ season: 1 }).lean(),
  ]);
  const data = whole.filter((r) => !r.assignedSeason).map(presentReview);
  const seasons = seasonDocs.map(presentReview);

  const overall = {};
  for (const id of new Set(seasons.map((s) => String(s.title)))) {
    const published = seasons.filter((s) => String(s.title) === id && s.status === "published");
    overall[id] = seriesRating(published.map((s) => s.rating));
  }
  res.json({ success: true, data, seasons, overall });
}

export async function createReview(req, res) {
  const title = await Title.findById(req.params.id);
  if (!title) throw fail(404, "Title not found");
  if (title.type === "series") throw fail(400, "Web series are reviewed season by season");
  if (await Review.exists({ title: title._id })) throw fail(409, "This title already has a review");

  const review = new Review({ title: title._id });
  review.set(checked(req.body));
  try {
    await review.save();
  } catch (error) {
    if (error.code === 11000) throw fail(409, "This title already has a review");
    throw error;
  }
  res.status(201).json({ success: true, data: presentReview(review) });
}

export async function updateReview(req, res) {
  const review = await findReview(req.params.id);
  review.set(checked(req.body));
  await review.save();
  res.json({ success: true, data: presentReview(review) });
}

export async function publishReview(req, res) {
  const review = await findReview(req.params.id);
  const errors = publishErrors(ratingsOf(review));
  if (Object.keys(errors).length) throw fail(400, Object.values(errors).join(". "), errors);
  review.status = "published";
  await review.save();
  res.json({ success: true, data: presentReview(review) });
}

export async function unpublishReview(req, res) {
  const review = await findReview(req.params.id);
  review.status = "draft";
  await review.save();
  res.json({ success: true, data: presentReview(review) });
}

export async function deleteReview(req, res) {
  const review = await findReview(req.params.id);
  await review.deleteOne();
  res.json({ success: true });
}
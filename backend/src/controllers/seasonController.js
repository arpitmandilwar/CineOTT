import Title from "../models/Title.js";
import Review from "../models/Review.js";
import SeasonReview from "../models/SeasonReview.js";
import { publishErrors } from "../validators/reviewValidator.js";
import { finalRating, presentReview, ratingsOf } from "../utils/rating.js";
import { checked, fail } from "../utils/reviewInput.js";

async function findSeries(id) {
  const title = await Title.findById(id);
  if (!title) throw fail(404, "Title not found");
  if (title.type !== "series") throw fail(400, "Season reviews are only for web series");
  return title;
}

function seasonNumber(value) {
  const number = /^\d{1,3}$/.test(String(value)) ? Number(value) : 0;
  if (number < 1 || number > 100) throw fail(400, "Season number must be a whole number from 1 to 100");
  return number;
}

async function findSeason(req) {
  const title = await findSeries(req.params.id);
  const season = seasonNumber(req.params.season);
  const review = await SeasonReview.findOne({ title: title._id, season });
  if (!review) throw fail(404, `Season ${season} has no review`);
  return review;
}

const taken = (season) => fail(409, `Season ${season} of this series already has a review`);

async function ensureFree(titleId, season) {
  if (await SeasonReview.exists({ title: titleId, season })) throw taken(season);
}

// the unique index is the final guard against two saves at the same moment
async function saveNew(review) {
  try {
    await review.save();
  } catch (error) {
    if (error.code === 11000) throw taken(review.season);
    throw error;
  }
}

export async function createSeason(req, res) {
  const title = await findSeries(req.params.id);
  const { season: input, ...body } = req.body || {};
  const season = seasonNumber(input);
  await ensureFree(title._id, season);

  const review = new SeasonReview({ title: title._id, season });
  review.set(checked(body));
  await saveNew(review);
  res.status(201).json({ success: true, data: presentReview(review) });
}

export async function updateSeason(req, res) {
  const review = await findSeason(req);
  const { season: _ignored, ...body } = req.body || {}; // the number comes from the address
  review.set(checked(body));
  await review.save();
  res.json({ success: true, data: presentReview(review) });
}

export async function publishSeason(req, res) {
  const review = await findSeason(req);
  const errors = publishErrors(ratingsOf(review));
  if (Object.keys(errors).length) throw fail(400, Object.values(errors).join(". "), errors);
  review.status = "published";
  await review.save();
  res.json({ success: true, data: presentReview(review) });
}

export async function unpublishSeason(req, res) {
  const review = await findSeason(req);
  review.status = "draft";
  await review.save();
  res.json({ success: true, data: presentReview(review) });
}

export async function deleteSeason(req, res) {
  const review = await findSeason(req);
  const { title, season } = review;
  await review.deleteOne();

  // If this season came from an older review, bring that one back (as a draft)
  const older = await Review.findOne({ title });
  const restored = older?.assignedSeason === season;
  if (restored) {
    older.assignedSeason = undefined;
    older.status = "draft";
    await older.save();
  }
  res.json({ success: true, restored });
}

// Copies an older whole-series review to one season. The original is kept.
export async function assignReview(req, res) {
  const title = await findSeries(req.params.id);
  const season = seasonNumber(req.body?.season);
  const older = await Review.findOne({ title: title._id });
  if (!older || older.assignedSeason) throw fail(404, "There is no unassigned review for this series");
  await ensureFree(title._id, season);

  const ratings = ratingsOf(older);
  const rating = finalRating(ratings);
  const review = new SeasonReview({
    title: title._id,
    season,
    ratings,
    averageRating: rating,
    ratingScale: 5,
    positives: older.positives,
    negatives: older.negatives,
    recommendation: older.recommendation,
    hasSpoilers: older.hasSpoilers,
    language: older.language,
    status: rating === null ? "draft" : older.status,
  });
  await saveNew(review);

  older.assignedSeason = season;
  await older.save();
  res.status(201).json({ success: true, data: presentReview(review) });
}
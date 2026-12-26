import Title from "../models/Title.js";
import Review from "../models/Review.js";
import SeasonReview from "../models/SeasonReview.js";
import { validateTitle, publishErrors } from "../validators/titleValidator.js";
import { uniqueSlug } from "../utils/slug.js";

const fail = (status, message, errors) => Object.assign(new Error(message), { status, errors });

function checked(body) {
  const { data, errors } = validateTitle(body);
  if (Object.keys(errors).length) throw fail(400, "Validation failed", errors);
  return data;
}

async function findOr404(id) {
  const doc = await Title.findById(id);
  if (!doc) throw fail(404, "Title not found");
  return doc;
}

export async function listAll(req, res) {
  const data = await Title.find().sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data });
}

export async function getOne(req, res) {
  res.json({ success: true, data: await findOr404(req.params.id) });
}

export async function create(req, res) {
  const data = checked(req.body);
  const doc = new Title({
    ...data,
    slug: await uniqueSlug(Title, data.title, data.releaseYear),
    publishedAt: data.status === "published" ? new Date() : null,
  });
  await doc.save();
  res.status(201).json({ success: true, data: doc });
}

export async function update(req, res) {
  const doc = await findOr404(req.params.id);
  const data = checked(req.body);

  // Once a title has been public, keep its link unchanged
  if (!doc.publishedAt) doc.slug = await uniqueSlug(Title, data.title, data.releaseYear, doc._id);

  doc.set(data);
  if (data.status === "published") doc.publishedAt ||= new Date();
  await doc.save();
  res.json({ success: true, data: doc });
}

export async function remove(req, res) {
  const doc = await findOr404(req.params.id);
  await Review.deleteOne({ title: doc._id });
  await SeasonReview.deleteMany({ title: doc._id });
  await doc.deleteOne();
  res.json({ success: true, data: { _id: req.params.id } });
}

export async function publish(req, res) {
  const doc = await findOr404(req.params.id);
  const errors = publishErrors(doc);
  if (Object.keys(errors).length) {
    throw fail(400, `Cannot publish: ${Object.values(errors).join(". ")}`, errors);
  }
  doc.status = "published";
  doc.publishedAt ||= new Date();
  await doc.save();
  res.json({ success: true, data: doc });
}

export async function unpublish(req, res) {
  const doc = await findOr404(req.params.id);
  doc.status = "draft";
  await doc.save();
  res.json({ success: true, data: doc });
}

export async function stats(req, res) {
  const [movies, series, published, drafts, wholeReviews, seasonReviews, recent] = await Promise.all([
    Title.countDocuments({ type: "movie" }),
    Title.countDocuments({ type: "series" }),
    Title.countDocuments({ status: "published" }),
    Title.countDocuments({ status: "draft" }),
    Review.countDocuments({ assignedSeason: { $exists: false } }),
    SeasonReview.countDocuments(),
    Title.find().sort({ createdAt: -1 }).limit(5).select("title type status createdAt").lean(),
  ]);
  const reviews = wholeReviews + seasonReviews;
  res.json({ success: true, data: { movies, series, published, drafts, reviews, recent } });
}
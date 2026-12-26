import Title from "../models/Title.js";
import { titleSeo } from "../utils/seo.js";
import { ratingMap, publicReviews } from "../utils/titleRatings.js";

const CARD = "title slug type releaseYear genres posterUrl";
const DB_SORTS = { latest: { createdAt: -1, _id: -1 }, oldest: { createdAt: 1, _id: 1 }, title: { title: 1, _id: 1 } };
const SORTS = [...Object.keys(DB_SORTS), "release_desc", "release_asc", "rating_desc", "rating_asc"];
const SEARCH_FIELDS = ["title", "originalTitle", "cast", "director", "genres", "language", "ottPlatforms"];
const FILTERS = { genre: "genres", language: "language", country: "country", platform: "ottPlatforms" };

const published = (filter = {}) => Title.find({ ...filter, status: "published" }).select("-__v");
const text = (value) => (typeof value === "string" ? value.trim().slice(0, 100) : "");
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const contains = (value) => new RegExp(escape(value), "i");
const exact = (value) => new RegExp(`^${escape(value)}$`, "i");
const searchFilter = (q) => SEARCH_FIELDS.map((field) => ({ [field]: contains(q) }));
const bad = (res, message) => res.status(400).json({ success: false, message });

// Adds the CineOTT Rating (for a series: the overall rating of its published seasons)
async function withRatings(titles) {
  const ratings = await ratingMap(titles);
  return titles.map((t) => ({ ...t, rating: ratings.get(String(t._id)) ?? null }));
}

// Release date and rating sorts: order the ids first, then load one page.
// Titles with no value always go last.
async function sortedPage(filter, sort, skip, limit) {
  const all = await Title.find(filter).select("_id type releaseYear releaseDate createdAt").lean();
  const direction = sort.endsWith("asc") ? 1 : -1;
  let value = (t) =>
    t.releaseDate ? new Date(t.releaseDate).getTime() : t.releaseYear ? Date.UTC(t.releaseYear, 0, 1) : null;

  if (sort.startsWith("rating")) {
    const ratings = await ratingMap(all);
    value = (t) => ratings.get(String(t._id));
  }

  all.sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (x === y) return new Date(b.createdAt) - new Date(a.createdAt);
    if (x == null) return 1;
    if (y == null) return -1;
    return (x - y) * direction;
  });

  const ids = all.slice(skip, skip + limit).map((t) => t._id);
  const found = await Title.find({ _id: { $in: ids } }).select(CARD).lean();
  const byId = new Map(found.map((t) => [String(t._id), t]));
  return { total: all.length, titles: ids.map((id) => byId.get(String(id))).filter(Boolean) };
}

export async function getPublished(req, res) {
  const { query } = req;
  const type = text(query.type);
  const sort = text(query.sort) || "latest";
  const year = text(query.year);
  const rating = text(query.rating);
  const page = Number(text(query.page) || 1);
  const limit = Number(text(query.limit) || 12);

  if (type && !["movie", "series"].includes(type)) return bad(res, "type must be movie or series");
  if (!SORTS.includes(sort)) return bad(res, "Unknown sort option");
  if (year && !/^\d{4}$/.test(year)) return bad(res, "year must have 4 digits");
  if (rating && !(Number(rating) >= 0 && Number(rating) <= 5)) return bad(res, "rating must be 0 to 5");
  if (!Number.isInteger(page) || page < 1 || page > 10000) return bad(res, "Invalid page");
  if (!Number.isInteger(limit) || limit < 1 || limit > 48) return bad(res, "limit must be 1 to 48");

  const filter = { status: "published" };
  if (type) filter.type = type;
  if (year) filter.releaseYear = Number(year);
  for (const [param, field] of Object.entries(FILTERS)) {
    const value = text(query[param]);
    if (value) filter[field] = exact(value);
  }
  const q = text(query.q);
  if (q) filter.$or = searchFilter(q);
  if (typeof query.slugs === "string") {
    filter.slug = { $in: query.slugs.split(",").filter(Boolean).slice(0, 100) };
  }
  if (rating) {
    const candidates = await Title.find(filter).select("_id type").lean();
    const ratings = await ratingMap(candidates);
    const matching = candidates.filter((t) => (ratings.get(String(t._id)) ?? -1) >= Number(rating));
    filter._id = { $in: matching.map((t) => t._id) };
  }

  const skip = (page - 1) * limit;
  let titles;
  let total;
  if (DB_SORTS[sort]) {
    let find = Title.find(filter).select(CARD).sort(DB_SORTS[sort]).skip(skip).limit(limit);
    if (sort === "title") find = find.collation({ locale: "en", strength: 2 });
    [titles, total] = await Promise.all([find.lean(), Title.countDocuments(filter)]);
  } else {
    ({ titles, total } = await sortedPage(filter, sort, skip, limit));
  }

  res.json({
    success: true,
    data: await withRatings(titles),
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    total,
  });
}

export async function getOptions(req, res) {
  const values = async (field) => {
    const found = await Title.distinct(field, { status: "published" });
    const unique = new Map(found.filter(Boolean).map((v) => [String(v).toLowerCase(), v]));
    return [...unique.values()].sort((a, b) => String(a).localeCompare(String(b)));
  };
  const [genres, years, languages, countries, platforms] = await Promise.all(
    ["genres", "releaseYear", "language", "country", "ottPlatforms"].map(values)
  );
  res.json({ success: true, data: { genres, years: years.sort((a, b) => b - a), languages, countries, platforms } });
}

export async function getSuggestions(req, res) {
  const q = text(req.query.q);
  if (q.length < 2) return res.json({ success: true, data: [] });

  const found = await published({ $or: searchFilter(q) })
    .select("title slug type releaseYear posterUrl")
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();
  const inName = (t) => (contains(q).test(t.title) ? 0 : 1); // title matches first
  res.json({ success: true, data: found.sort((a, b) => inName(a) - inName(b)).slice(0, 6) });
}

export async function getRelated(req, res) {
  const current = await Title.findOne({ slug: req.params.slug, status: "published" }).lean();
  if (!current) return res.status(404).json({ success: false, message: "Title not found" });

  const genres = current.genres || [];
  const shares = [];
  if (genres.length) shares.push({ genres: { $in: genres.map(exact) } });
  if (current.language) shares.push({ language: exact(current.language) });
  if (!shares.length) return res.json({ success: true, data: [] });

  const found = await published({ _id: { $ne: current._id }, $or: shares })
    .select(`${CARD} language`)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const mine = new Set(genres.map((g) => g.toLowerCase()));
  const score = (t) =>
    (t.genres || []).filter((g) => mine.has(g.toLowerCase())).length * 3 +
    (current.language && t.language?.toLowerCase() === current.language.toLowerCase() ? 2 : 0) +
    (t.type === current.type ? 1 : 0);

  const top = found.sort((a, b) => score(b) - score(a)).slice(0, 4);
  res.json({ success: true, data: await withRatings(top) });
}

export async function getFeaturedTitles(req, res) {
  const latest = async (type) =>
    withRatings(await published({ type }).sort({ createdAt: -1 }).limit(8).lean());
  const [movies, series] = await Promise.all([latest("movie"), latest("series")]);
  res.json({ success: true, data: { movies, series } });
}

export async function getBySlug(req, res) {
  const title = await Title.findOne({ slug: req.params.slug, status: "published" }).select("-__v").lean();
  if (!title) return res.status(404).json({ success: false, message: "Title not found" });

  const info = await publicReviews(title);
  const { rating, review, seasonReviews } = info;
  // "seasons" on a title is the season count, so season reviews use their own key
  res.json({
    success: true,
    data: { ...title, rating, review, seasonReviews, seo: titleSeo(title, info) },
  });
}
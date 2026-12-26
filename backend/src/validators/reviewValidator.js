import { CATEGORIES, SCALE, finalRating } from "../utils/rating.js";

const LISTS = ["positives", "negatives"];
const RECOMMENDATIONS = ["", "must_watch", "recommended", "average", "skip"];
const ALLOWED = [...LISTS, "ratings", "recommendation", "hasSpoilers", "language", "status"];
// Removed fields: silently ignored, so an old open tab cannot set or erase them
const IGNORED = ["heading", "shortReview", "body", "rating", "averageRating"];

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// null = left empty, undefined = invalid
function parseScore(value) {
  if (value === undefined || value === null || value === "") return null;
  if (!["number", "string"].includes(typeof value)) return undefined;
  const number = Number(value);
  // two decimals allowed, so halved old values such as 4.25 stay editable
  const twoDecimals = Math.abs(number * 100 - Math.round(number * 100)) < 1e-9;
  return number >= 0 && number <= SCALE && twoDecimals ? number : undefined;
}

// "ratings" must already be out of 5
export function publishErrors(ratings) {
  return finalRating(ratings) === null ? { ratings: "Fill all seven category ratings to publish" } : {};
}

export function validateReview(input) {
  const errors = {};
  const source = isObject(input) ? input : {};
  const data = {};
  for (const key of Object.keys(source)) {
    if (!ALLOWED.includes(key) && !IGNORED.includes(key)) errors[key] = "Unknown field";
  }

  for (const key of LISTS) {
    const value = source[key] ?? [];
    if (!Array.isArray(value) || value.length > 20 || value.some((v) => typeof v !== "string" || v.length > 200)) {
      errors[key] = `${key}: up to 20 points of 200 characters each`;
    } else data[key] = value.map((v) => v.trim()).filter(Boolean);
  }

  const scores = isObject(source.ratings) ? source.ratings : {};
  if (Object.keys(scores).some((key) => !CATEGORIES.includes(key))) errors.ratings = "Unknown rating category";
  data.ratings = {};
  for (const key of CATEGORIES) {
    const value = parseScore(scores[key]);
    if (value === undefined) errors[key] = `${key}: use 0 to 5 with at most two decimals`;
    else data.ratings[key] = value;
  }
  data.averageRating = finalRating(data.ratings); // calculated here, never taken from the request

  data.recommendation = source.recommendation ?? "";
  if (!RECOMMENDATIONS.includes(data.recommendation)) errors.recommendation = "Choose a valid recommendation";

  data.hasSpoilers = source.hasSpoilers ?? false;
  if (typeof data.hasSpoilers !== "boolean") errors.hasSpoilers = "Spoiler warning must be true or false";

  data.language = source.language ?? "en";
  if (!["en", "hi"].includes(data.language)) errors.language = "Choose Hindi or English";

  data.status = source.status ?? "draft";
  if (!["draft", "published"].includes(data.status)) errors.status = "Choose draft or published";
  if (data.status === "published") {
    for (const [key, message] of Object.entries(publishErrors(data.ratings))) errors[key] ??= message;
  }

  return { data, errors };
}
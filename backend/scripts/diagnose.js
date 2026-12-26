// READ-ONLY check of your files, database and running server. Changes nothing.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import Title from "../src/models/Title.js";
import Review from "../src/models/Review.js";
import { CATEGORIES, finalRating } from "../src/utils/rating.js";

const source = (path) => readFile(new URL(`../src/${path}`, import.meta.url), "utf8").catch(() => "");
const controller = await source("controllers/titleController.js");
const seo = await source("utils/seo.js");

console.log("\n1. Saved files");
for (const [label, passed] of [
  ["titleController.js reads the category ratings", controller.includes('.select("title ratings")') && controller.includes("finalRating(r.ratings)")],
  ["titleController.js sends the new review format", controller.includes("presentReview(found)")],
  ["seo.js imports finalRating", seo.includes('from "./rating.js"')],
  ["seo.js has no leftover old code", !/\bsafe\b/.test(seo)],
]) console.log(passed ? "  OK     " : "  WRONG  ", label);

async function ask(path) {
  try {
    const response = await fetch(`http://localhost:${process.env.PORT || 5000}/api${path}`);
    return { status: response.status, body: await response.json() };
  } catch {
    return { status: "server not running", body: {} };
  }
}

mongoose.set("autoIndex", false);
mongoose.set("autoCreate", false);
await mongoose.connect(process.env.MONGODB_URI);
const titles = await Title.find().lean();
const reviews = await Review.find().lean();

const rows = [];
for (const t of titles) {
  const review = reviews.find((r) => String(r.title) === String(t._id));
  const details = await ask(`/titles/${encodeURIComponent(t.slug)}`);
  const card = await ask(`/titles?slugs=${encodeURIComponent(t.slug)}`);
  rows.push({
    slug: t.slug,
    title: t.status,
    review: review?.status ?? "none",
    filled: review ? `${CATEGORIES.filter((k) => typeof review.ratings?.[k] === "number").length}/7` : "-",
    saved: finalRating(review?.ratings) ?? "-",
    shown: card.body.data?.[0]?.rating ?? "-",
    page: details.status === 200 ? 200 : `${details.status} ${details.body.message ?? ""}`,
  });
}
console.log("\n2. Titles and reviews");
console.table(rows);
await mongoose.disconnect();
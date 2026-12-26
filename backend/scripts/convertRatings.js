// Converts ratings saved out of 10 to out of 5.
//   node scripts/convertRatings.js          preview only, changes nothing
//   node scripts/convertRatings.js --apply  backs up, then converts
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import Review from "../src/models/Review.js";
import Title from "../src/models/Title.js";
import { CATEGORIES, finalRating, ratingsOf } from "../src/utils/rating.js";

const apply = process.argv.includes("--apply");
// Only records never marked as 5-point, so running twice cannot halve twice
const notConverted = { ratingScale: { $exists: false }, assignedSeason: { $exists: false } };

mongoose.set("autoIndex", false);
mongoose.set("autoCreate", false);
await mongoose.connect(process.env.MONGODB_URI);

const reviews = (await Review.find(notConverted).lean()).filter((r) =>
  CATEGORIES.some((key) => typeof r.ratings?.[key] === "number")
);
const titles = await Title.find().select("title").lean();
const names = new Map(titles.map((t) => [String(t._id), t.title]));
const list = (ratings) => CATEGORIES.map((key) => ratings?.[key] ?? "-").join(" ");

console.log(`Order of the seven numbers: ${CATEGORIES.join(", ")}`);
console.table(
  reviews.map((r) => ({
    title: names.get(String(r.title)) ?? "(title missing)",
    status: r.status,
    storedNow: list(r.ratings),
    after: list(ratingsOf(r)),
    newRating: finalRating(ratingsOf(r)) ?? "incomplete",
  }))
);
console.log(`${reviews.length} review(s) to convert`);

if (!apply) {
  console.log("Preview only. Nothing was changed.");
} else if (reviews.length) {
  const folder = new URL("../backups/", import.meta.url);
  await mkdir(folder, { recursive: true });
  const file = new URL(`reviews-${new Date().toISOString().replace(/[:.]/g, "-")}.json`, folder);
  await writeFile(file, JSON.stringify(reviews, null, 2), { flag: "wx" });
  console.log("Backup written:", fileURLToPath(file));

  let done = 0;
  for (const r of reviews) {
    const ratings = ratingsOf(r);
    const set = { ratingScale: 5, averageRating: finalRating(ratings) };
    for (const key of CATEGORIES) if (ratings[key] !== null) set[`ratings.${key}`] = ratings[key];
    const result = await Review.updateOne({ _id: r._id, ...notConverted }, { $set: set }, { timestamps: false });
    done += result.modifiedCount;
  }
  console.log(`${done} review(s) converted`);
}
await mongoose.disconnect();
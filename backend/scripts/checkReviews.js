// READ-ONLY: shows each saved review under the new rating rule. Changes nothing.
import "dotenv/config";
import mongoose from "mongoose";
import Review from "../src/models/Review.js";
import Title from "../src/models/Title.js";
import { finalRating } from "../src/utils/rating.js";

mongoose.set("autoIndex", false);
mongoose.set("autoCreate", false);
await mongoose.connect(process.env.MONGODB_URI);

const reviews = await Review.find().lean();
const titles = await Title.find().select("title").lean();
const names = new Map(titles.map((t) => [String(t._id), t.title]));

console.table(
  reviews.map((r) => ({
    title: names.get(String(r.title)) ?? "(title missing)",
    status: r.status,
    oldRating: r.rating ?? "none",
    newRating: finalRating(r.ratings) ?? "incomplete",
  }))
);
console.log(`${reviews.length} review(s) checked`);
await mongoose.disconnect();
import mongoose from "mongoose";

// max stays 10 so reviews saved on the old scale can still be published or unpublished
const score = { type: Number, min: 0, max: 10 };

// Movie reviews, plus older whole-series reviews ("title" is unique)
const reviewSchema = new mongoose.Schema(
  {
    title: { type: mongoose.Schema.Types.ObjectId, ref: "Title", required: true, unique: true },
    heading: { type: String, default: "" }, // no longer used, kept for old data
    shortReview: { type: String, default: "" }, // no longer used
    body: { type: String, default: "" }, // no longer used
    ratings: {
      story: score,
      acting: score,
      direction: score,
      cinematography: score,
      music: score,
      screenplay: score,
      entertainment: score,
    },
    averageRating: score,
    rating: score, // old manual rating, no longer used
    ratingScale: Number, // 5 = saved out of 5. Missing = old 10-point data. No default on purpose.
    assignedSeason: Number, // set when an older series review was copied to a season
    positives: [String],
    negatives: [String],
    recommendation: {
      type: String,
      enum: ["", "must_watch", "recommended", "average", "skip"],
      default: "",
    },
    hasSpoilers: { type: Boolean, default: false },
    language: { type: String, enum: ["en", "hi"], default: "en" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);
import mongoose from "mongoose";

const score = { type: Number, min: 0, max: 5 };

// One review per web series and season number
const seasonReviewSchema = new mongoose.Schema(
  {
    title: { type: mongoose.Schema.Types.ObjectId, ref: "Title", required: true },
    season: { type: Number, required: true, min: 1, max: 100 },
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
    ratingScale: { type: Number, default: 5 },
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

seasonReviewSchema.index({ title: 1, season: 1 }, { unique: true });

export default mongoose.model("SeasonReview", seasonReviewSchema);
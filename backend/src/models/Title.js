import mongoose from "mongoose";

const text = { type: String, default: "" };

const titleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    originalTitle: text,
    slug: { type: String, required: true, unique: true },
    type: { type: String, enum: ["movie", "series"], required: true },
    releaseYear: Number,
    releaseDate: Date,
    genres: [String],
    language: text,
    country: text,
    director: text,
    cast: [String],
    duration: Number,
    seasons: Number,
    episodes: Number,
    synopsis: text,
    posterUrl: text,
    backdropUrl: text,
    posterAttribution: text,
    imageSource: text,
    trailerUrl: text,
    ottPlatforms: [String],
    ageRating: text,
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: Date,
  },
  { timestamps: true }
);

titleSchema.index({ status: 1, type: 1, createdAt: -1 });
titleSchema.index({ status: 1, releaseYear: -1 });

export default mongoose.model("Title", titleSchema);
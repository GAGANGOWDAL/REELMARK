import mongoose, { Schema } from 'mongoose';

/**
 * Mongoose Movie Schema (MERN Database Model)
 * -------------------------------------------
 * Represents each film stored in the "movies" MongoDB collection.
 */
const aiConsensusSchema = new Schema(
  {
    headline: { type: String, required: true },
    verdict: { type: String, required: true },
    strengths: { type: [String], default: [] },
    critiques: { type: [String], default: [] },
    updatedAt: { type: String, required: true },
  },
  { _id: false }
);

const movieSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    director: { type: String, required: true, trim: true },
    releaseYear: { type: Number, required: true },
    runtimeMinutes: { type: Number, required: true },
    genre: { type: String, required: true, trim: true },
    language: { type: String, required: true, default: 'English', trim: true },
    synopsis: { type: String, required: true },
    cast: { type: [String], default: [] },
    posterUrl: { type: String, default: '' },
    backdropUrl: { type: String, default: '' },
    posterPalette: { type: String, default: 'obsidian' },
    inWatchlist: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    aiConsensus: { type: aiConsensusSchema, default: null },
    createdAt: { type: String, required: true },
  },
  {
    versionKey: false,
  }
);

export const MovieModel = mongoose.models.Movie || mongoose.model('Movie', movieSchema);

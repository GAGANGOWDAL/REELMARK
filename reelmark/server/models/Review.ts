import mongoose, { Schema } from 'mongoose';

/**
 * Mongoose Review Schema (MERN Database Model)
 * --------------------------------------------
 * Stores individual user ratings (0.5 to 5.0 stars) and written reviews
 * linked to a film via movieId.
 */
const reviewSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    movieId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 0.5, max: 5.0 },
    comment: { type: String, required: true, trim: true },
    containsSpoilers: { type: Boolean, default: false },
    watchedDate: { type: String, required: true },
    likes: { type: Number, default: 0 },
    createdAt: { type: String, required: true },
  },
  {
    versionKey: false,
  }
);

export const ReviewModel = mongoose.models.Review || mongoose.model('Review', reviewSchema);

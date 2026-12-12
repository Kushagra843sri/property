import { Schema, model } from 'mongoose';

const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    property: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 1000 },
    hidden: { type: Boolean, default: false }, // set by the admin; editing the review does not clear it
  },
  { timestamps: true },
);

// One review per user per listing; posting again edits it.
reviewSchema.index({ user: 1, property: 1 }, { unique: true });
reviewSchema.index({ property: 1, hidden: 1, createdAt: -1 });
reviewSchema.index({ createdAt: -1 });

export const Review = model('Review', reviewSchema);

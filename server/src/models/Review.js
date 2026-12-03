import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },

    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bike",
      required: true
    },

    type: {
      type: String,
      enum: ["RENTER_TO_OWNER", "OWNER_TO_RENTER"],
      required: true
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },

    communicationRating: {
      type: Number,
      min: 1,
      max: 5
    },

    experienceRating: {
      type: Number,
      min: 1,
      max: 5
    },

    comment: {
      type: String,
      maxlength: 1000,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

reviewSchema.index(
  { booking: 1, reviewer: 1, type: 1 },
  { unique: true }
);

reviewSchema.index({ bike: 1, createdAt: -1 });
reviewSchema.index({ reviewee: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
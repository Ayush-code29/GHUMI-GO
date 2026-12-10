
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Bike from "../models/Bike.js";

import {
  getPagination,
  paginationMeta,
} from "../utils/pagination.js";

export const create = asyncHandler(async (req, res) => {
  const {
    bookingId,
    rating,
    communicationRating,
    experienceRating,
    comment,
  } = req.body;

  const booking = await Booking.findOne({
    _id: bookingId,
    status: "completed",
  });

  if (!booking) {
    throw new ApiError(
      404,
      "Completed rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  const uid = String(req.user.id);
  const renter = String(booking.renter);
  const owner = String(booking.owner);

  let type;
  let reviewee;

  if (uid === renter) {
    type = "RENTER_TO_OWNER";
    reviewee = owner;
  } else if (uid === owner) {
    type = "OWNER_TO_RENTER";
    reviewee = renter;
  } else {
    throw new ApiError(
      403,
      "Only rental participants can review",
      "REVIEW_FORBIDDEN"
    );
  }

  const review = await Review.create({
    booking: booking._id,
    reviewer: uid,
    reviewee,
    bike: booking.bike,
    type,
    rating,
    communicationRating,
    experienceRating,
    comment,
  });

  if (type === "RENTER_TO_OWNER") {
    const stats = await Review.aggregate([
      {
        $match: {
          bike: booking.bike,
          type: "RENTER_TO_OWNER",
        },
      },
      {
        $group: {
          _id: null,
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    await Bike.updateOne(
      { _id: booking.bike },
      {
        $set: {
          averageRating: Number(
            (stats[0]?.avg || 0).toFixed(2)
          ),
          totalReviews: stats[0]?.count || 0,
        },
      }
    );
  }

  res.status(201).json(
    new ApiResponse(201, "Review submitted", review)
  );
});

export const publicReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    type: "RENTER_TO_OWNER",
    comment: {
      $exists: true,
      $ne: "",
    },
  };

  const [items, total] = await Promise.all([
    Review.find(filter)
      .select("rating comment createdAt reviewer bike")
      .populate("reviewer", "name profileImage")
      .populate("bike", "brand model")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      "Public rental reviews fetched successfully",
      items,
      paginationMeta(page, limit, total)
    )
  );
});

export const bikeReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    bike: req.params.bikeId,
  };

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate("reviewer", "name profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      "Reviews fetched",
      items,
      paginationMeta(page, limit, total)
    )
  );
});

export const userReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    reviewee: req.params.userId,
  };

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate("reviewer", "name profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      "User reviews fetched",
      items,
      paginationMeta(page, limit, total)
    )
  );
});

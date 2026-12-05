import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Dispute from "../models/Dispute.js";
import Booking from "../models/Booking.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

export const create = asyncHandler(
  async (req, res) => {
    const booking = await Booking.findById(
      req.body.bookingId
    );

    if (!booking) {
      throw new ApiError(
        404,
        "Rental not found",
        "BOOKING_NOT_FOUND"
      );
    }

    const uid = String(req.user.id);

    if (
      ![
        String(booking.renter),
        String(booking.owner)
      ].includes(uid)
    ) {
      throw new ApiError(
        403,
        "Only rental participants can dispute",
        "DISPUTE_FORBIDDEN"
      );
    }

    if (
      [
        "requested",
        "rejected",
        "cancelled_by_renter",
        "cancelled_by_owner"
      ].includes(booking.status)
    ) {
      throw new ApiError(
        409,
        "Dispute is not allowed for this rental state",
        "DISPUTE_NOT_ALLOWED"
      );
    }

    const other =
      uid === String(booking.renter)
        ? booking.owner
        : booking.renter;

    const dispute = await Dispute.create({
      booking: booking._id,
      raisedBy: uid,
      againstUser: other,
      type: req.body.type,
      description: req.body.description
    });

    booking.status = "disputed";
    booking.disputedAt = new Date();

    await booking.save();

    res.status(201).json(
      new ApiResponse(
        201,
        "Dispute submitted",
        dispute
      )
    );
  }
);

export const mine = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {
      raisedBy: req.user.id
    };

    const [items, total] = await Promise.all([
      Dispute.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Dispute.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Disputes fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const getOne = asyncHandler(
  async (req, res) => {
    const dispute = await Dispute.findById(
      req.params.disputeId
    ).populate("booking");

    if (!dispute) {
      throw new ApiError(
        404,
        "Dispute not found",
        "DISPUTE_NOT_FOUND"
      );
    }

    if (
      req.user.role !== "admin" &&
      ![
        String(dispute.raisedBy),
        String(dispute.againstUser)
      ].includes(String(req.user.id))
    ) {
      throw new ApiError(
        403,
        "Forbidden",
        "DISPUTE_FORBIDDEN"
      );
    }

    res.status(200).json(
      new ApiResponse(
        200,
        "Dispute fetched",
        dispute
      )
    );
  }
);
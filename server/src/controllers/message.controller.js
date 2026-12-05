import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Message from "../models/Message.js";
import Booking from "../models/Booking.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

export const list = asyncHandler(
  async (req, res) => {
    const booking = await Booking.findById(
      req.params.bookingId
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
        "Only rental participants can read messages",
        "MESSAGE_FORBIDDEN"
      );
    }

    const { page, limit, skip } = getPagination(req.query);

    const filter = {
      booking: booking._id
    };

    const [items, total] = await Promise.all([
      Message.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("sender", "name profileImage")
        .lean(),

      Message.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Messages fetched",
        items.reverse(),
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const send = asyncHandler(
  async (req, res) => {
    const booking = await Booking.findById(
      req.params.bookingId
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
        "Only rental participants can message",
        "MESSAGE_FORBIDDEN"
      );
    }

    if (
      [
        "rejected",
        "cancelled_by_renter",
        "cancelled_by_owner",
        "cancelled_by_admin"
      ].includes(booking.status)
    ) {
      throw new ApiError(
        409,
        "Messaging is closed for this rental",
        "MESSAGE_CLOSED"
      );
    }

    const receiver =
      uid === String(booking.renter)
        ? booking.owner
        : booking.renter;

    const message = await Message.create({
      booking: booking._id,
      sender: uid,
      receiver,
      content: req.body.content
    });

    res.status(201).json(
      new ApiResponse(
        201,
        "Message sent",
        message
      )
    );
  }
);

export const markRead = asyncHandler(
  async (req, res) => {
    const message = await Message.findOneAndUpdate(
      {
        _id: req.params.messageId,
        receiver: req.user.id
      },
      {
        $set: {
          readAt: new Date()
        }
      },
      { new: true }
    );

    if (!message) {
      throw new ApiError(
        404,
        "Message not found",
        "MESSAGE_NOT_FOUND"
      );
    }

    res.status(200).json(
      new ApiResponse(
        200,
        "Message marked read",
        message
      )
    );
  }
);
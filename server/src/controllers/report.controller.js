import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Report from "../models/Report.js";
import User from "../models/User.js";
import Bike from "../models/Bike.js";
import Booking from "../models/Booking.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

export const create = asyncHandler(
  async (req, res) => {
    const {
      targetType,
      targetId,
      reason
    } = req.body;

    let target;

    if (targetType === "user") {
      target = await User.findById(targetId).select("_id");
    }

    if (targetType === "bike") {
      target = await Bike.findById(targetId).select(
        "_id owner"
      );
    }

    if (targetType === "booking") {
      target = await Booking.findById(targetId).select(
        "_id renter owner"
      );
    }

    if (!target) {
      throw new ApiError(
        404,
        "Report target not found",
        "REPORT_TARGET_NOT_FOUND"
      );
    }

    if (
      targetType === "user" &&
      String(target._id) === String(req.user.id)
    ) {
      throw new ApiError(
        400,
        "You cannot report yourself",
        "INVALID_REPORT_TARGET"
      );
    }

    if (
      targetType === "bike" &&
      String(target.owner) === String(req.user.id)
    ) {
      throw new ApiError(
        400,
        "You cannot report your own bike",
        "INVALID_REPORT_TARGET"
      );
    }

    if (
      targetType === "booking" &&
      ![
        String(target.renter),
        String(target.owner)
      ].includes(String(req.user.id))
    ) {
      throw new ApiError(
        403,
        "Only booking participants can report this rental",
        "REPORT_FORBIDDEN"
      );
    }

    const report = await Report.create({
      reportedBy: req.user.id,
      targetType,
      targetId,
      reason
    });

    res.status(201).json(
      new ApiResponse(
        201,
        "Report submitted",
        report
      )
    );
  }
);

export const mine = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {
      reportedBy: req.user.id
    };

    const [items, total] = await Promise.all([
      Report.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Report.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Reports fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);
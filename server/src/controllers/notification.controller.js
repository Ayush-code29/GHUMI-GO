import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Notification from "../models/Notification.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

export const list = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const [items, total] = await Promise.all([
      Notification.find({
        user: req.user.id
      })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Notification.countDocuments({
        user: req.user.id
      })
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Notifications fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const unreadCount = asyncHandler(
  async (req, res) => {
    const count = await Notification.countDocuments({
      user: req.user.id,
      readAt: null
    });

    res.status(200).json(
      new ApiResponse(
        200,
        "Unread count fetched",
        { count }
      )
    );
  }
);

export const markRead = asyncHandler(
  async (req, res) => {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.notificationId,
        user: req.user.id,
        readAt: null
      },
      {
        $set: {
          readAt: new Date()
        }
      },
      { new: true }
    );

    if (!notification) {
      throw new ApiError(
        404,
        "Notification not found",
        "NOTIFICATION_NOT_FOUND"
      );
    }

    res.status(200).json(
      new ApiResponse(
        200,
        "Notification marked read",
        notification
      )
    );
  }
);

export const markAllRead = asyncHandler(
  async (req, res) => {
    const result = await Notification.updateMany(
      {
        user: req.user.id,
        readAt: null
      },
      {
        $set: {
          readAt: new Date()
        }
      }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Notifications marked read",
        {
          modifiedCount: result.modifiedCount
        }
      )
    );
  }
);
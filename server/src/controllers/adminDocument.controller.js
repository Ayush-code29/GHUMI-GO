
import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import Verification from "../models/Verification.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

const DOCUMENT_URL_TTL_SECONDS = 5 * 60;

// Admin verification queue
export const listVerificationQueue = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};

    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    } else if (!req.query.status) {
      filter.status = "pending";
    }

    if (req.query.type) {
      filter.type = req.query.type;
    }

    const [items, total] = await Promise.all([
      Verification.find(filter)
        .select("-document.publicId")
        .populate("user", "name email")
        .populate("bike", "brand model images")
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Verification.countDocuments(filter)
    ]);

    return res.status(200).json(
      new ApiResponse(
        200,
        "Verification queue fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

// Generate secure preview URL for a private document
export const getVerificationDocumentPreview = asyncHandler(
  async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.verificationId)) {
      throw new ApiError(
        400,
        "Invalid verification ID",
        "INVALID_VERIFICATION_ID"
      );
    }

    const verification = await Verification.findById(
      req.params.verificationId
    )
      .select(
        "+document.publicId document.resourceType document.deliveryType document.format status type"
      )
      .lean();

    if (!verification) {
      throw new ApiError(
        404,
        "Verification record not found",
        "VERIFICATION_NOT_FOUND"
      );
    }

    const document = verification.document;

    if (!document?.publicId || !document?.format) {
      throw new ApiError(
        404,
        "The submitted document is not available",
        "DOCUMENT_NOT_FOUND"
      );
    }

    if (document.deliveryType !== "authenticated") {
      throw new ApiError(
        409,
        "Unsupported document storage configuration",
        "UNSUPPORTED_DOCUMENT_STORAGE"
      );
    }

    const expiresAt =
      Math.floor(Date.now() / 1000) +
      DOCUMENT_URL_TTL_SECONDS;

    const url = cloudinary.utils.private_download_url(
      document.publicId,
      document.format,
      {
        resource_type: document.resourceType || "image",
        type: "authenticated",
        expires_at: expiresAt,
        attachment: false
      }
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        "Secure document preview generated",
        {
          url,
          format: document.format,
          resourceType: document.resourceType || "image",
          expiresAt
        }
      )
    );
  }
);

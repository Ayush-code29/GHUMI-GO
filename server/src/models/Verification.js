
import mongoose from "mongoose";

import {
  VERIFICATION_STATUS,
  VERIFICATION_TYPES
} from "../utils/constants.js";

const verificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bike",
      default: null
    },

    type: {
      type: String,
      enum: Object.values(VERIFICATION_TYPES),
      required: true,
      index: true
    },

    applicantName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    dateOfBirth: {
      type: Date,
      required: true
    },

    ageAtSubmission: {
      type: Number,
      required: true,
      min: 18,
      max: 100
    },

    document: {
      publicId: {
        type: String,
        required: true,
        select: false
      },

      resourceType: {
        type: String,
        enum: ["image"],
        default: "image"
      },

      deliveryType: {
        type: String,
        enum: ["authenticated"],
        default: "authenticated"
      },

      format: {
        type: String,
        enum: ["jpg", "jpeg", "png", "webp"],
        required: true
      },

      bytes: {
        type: Number,
        required: true,
        min: 1
      }
    },

    status: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      index: true
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    },

    expiresAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

verificationSchema.index({
  user: 1,
  type: 1,
  createdAt: -1
});

verificationSchema.index({
  status: 1,
  type: 1,
  createdAt: 1
});

const Verification = mongoose.model(
  "Verification",
  verificationSchema
);

export default Verification;

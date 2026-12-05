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
      required: function () {
        return ["student_id", "aadhaar", "government_id"].includes(
          this.type
        );
      },
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    dateOfBirth: {
      type: Date,
      required: function () {
        return ["student_id", "aadhaar", "government_id"].includes(
          this.type
        );
      }
    },

    ageAtSubmission: {
      type: Number,
      required: function () {
        return ["student_id", "aadhaar", "government_id"].includes(
          this.type
        );
      },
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
        enum: ["image", "raw"],
        default: "image"
      },

      deliveryType: {
        type: String,
        enum: ["authenticated"],
        default: "authenticated"
      },

      format: {
        type: String,
        enum: ["jpg", "jpeg", "png", "webp", "pdf"],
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
    },

    documentType: {
      type: String,
      enum: [
        "student_id",
        "government_id",
        "driving_license",
        "masked_aadhaar",
        "bike_rc"
      ]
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

verificationSchema.index(
  { user: 1, type: 1 },
  {
    unique: true,
    name: "one_active_owner_verification_per_user",
    partialFilterExpression: {
      type: "owner",
      status: {
        $in: ["pending", "under_review", "verified"]
      }
    }
  }
);

const Verification = mongoose.model(
  "Verification",
  verificationSchema
);

export default Verification;
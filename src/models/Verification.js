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
      ref: "Bike"
    },

    type: {
      type: String,
      enum: Object.values(VERIFICATION_TYPES),
      required: true
    },

    document: {
      publicId: {
        type: String,
        required: true,
        select: false
      },
      resourceType: {
        type: String,
        default: "image"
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
      maxlength: 500
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    reviewedAt: Date,

    expiresAt: Date
  },
  {
    timestamps: true
  }
);

verificationSchema.index({ user: 1, type: 1, status: 1 });
verificationSchema.index({ bike: 1, type: 1 });

const Verification = mongoose.model("Verification", verificationSchema);

export default Verification;
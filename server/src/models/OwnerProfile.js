
import mongoose from "mongoose";
import { VERIFICATION_STATUS } from "../utils/constants.js";

const ownerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      line1: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
      },
      line2: {
        type: String,
        trim: true,
        maxlength: 150
      },
      city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
      },
      state: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
      },
      pincode: {
        type: String,
        required: true,
        trim: true
      },
      country: {
        type: String,
        default: "India",
        trim: true
      }
    },

    documentType: {
      type: String,
      enum: ["government_id", "driving_license", "masked_aadhaar"],
      required: true
    },

    latestVerification: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Verification",
      required: true
    },

    status: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      index: true
    }
  },
  {
    timestamps: true
  }
);

ownerProfileSchema.index({ status: 1, createdAt: 1 });

const OwnerProfile = mongoose.model("OwnerProfile", ownerProfileSchema);

export default OwnerProfile;

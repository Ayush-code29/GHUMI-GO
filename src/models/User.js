import mongoose from "mongoose";
import {
  USER_ROLES,
  ACCOUNT_STATUS,
  VERIFICATION_STATUS
} from "../utils/constants.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },

    campusEmail: {
      type: String,
      lowercase: true,
      trim: true
    },

    passwordHash: {
      type: String,
      required: true,
      select: false
    },

    phone: {
      type: String,
      trim: true
    },

    profileImage: {
      url: String,
      publicId: String
    },

    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.RENTER
    },

    accountStatus: {
      type: String,
      enum: Object.values(ACCOUNT_STATUS),
      default: ACCOUNT_STATUS.ACTIVE
    },

    studentVerificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING
    },

    ownerVerificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING
    },

    refreshTokenHash: {
      type: String,
      select: false
    },

    passwordChangedAt: Date,

    lastLoginAt: Date,

    suspendedAt: Date,

    suspensionReason: {
      type: String,
      maxlength: 500
    }
  },
  {
    timestamps: true,
    versionKey: "__v"
  }
);

userSchema.index({ role: 1, accountStatus: 1 });
userSchema.index({ name: "text", email: "text" });

const User = mongoose.model("User", userSchema);

export default User;
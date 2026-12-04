
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { VERIFICATION_STATUS, USER_ROLES } from "../utils/constants.js";
import asyncHandler from "../utils/asyncHandler.js";

export const requireVerifiedOwner = asyncHandler(async (req, res, next) => {
  const userId = req.user?.id || req.user?._id;

  const user = await User.findById(userId).select(
    "role accountStatus ownerVerificationStatus"
  );

  if (!user || user.accountStatus !== "active") {
    throw new ApiError(
      403,
      "Active account required",
      "ACCOUNT_NOT_ACTIVE"
    );
  }

  if (
    user.role !== USER_ROLES.OWNER ||
    user.ownerVerificationStatus !== VERIFICATION_STATUS.VERIFIED
  ) {
    throw new ApiError(
      403,
      "Only approved bike owners can perform this action",
      "VERIFIED_OWNER_REQUIRED"
    );
  }

  req.owner = user;
  next();
});

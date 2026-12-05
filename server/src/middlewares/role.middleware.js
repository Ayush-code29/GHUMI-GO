import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const requireRole = (...roles) =>
  asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new ApiError(
        401,
        "Authentication required",
        "UNAUTHORIZED"
      );
    }

    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        "You are not allowed to perform this action",
        "FORBIDDEN"
      );
    }

    next();
  });

export const requireStudentVerified = asyncHandler(
  async (req, res, next) => {
    if (req.user?.studentVerificationStatus !== "verified") {
      throw new ApiError(
        403,
        "Verified student account required",
        "STUDENT_VERIFICATION_REQUIRED"
      );
    }

    next();
  }
);
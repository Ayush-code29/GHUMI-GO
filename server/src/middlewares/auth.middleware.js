
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(
      401,
      "Authentication token is required",
      "UNAUTHORIZED"
    );
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    throw new ApiError(
      401,
      "Invalid authentication token",
      "INVALID_TOKEN"
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(
        401,
        "Access token has expired",
        "TOKEN_EXPIRED"
      );
    }

    throw new ApiError(
      401,
      "Invalid access token",
      "INVALID_TOKEN"
    );
  }

  const userId = decoded.sub || decoded.id || decoded.userId;

  if (!userId) {
    throw new ApiError(
      401,
      "Invalid token payload",
      "INVALID_TOKEN_PAYLOAD"
    );
  }

  const user = await User.findById(userId).select(
    "_id email role accountStatus studentVerificationStatus ownerVerificationStatus"
  );

  if (!user) {
    throw new ApiError(
      401,
      "User account not found",
      "USER_NOT_FOUND"
    );
  }

  if (user.accountStatus !== "active") {
    throw new ApiError(
      403,
      "Your account is not active",
      "ACCOUNT_NOT_ACTIVE"
    );
  }

  req.user = {
    id: user._id.toString(),
    _id: user._id,
    email: user.email,
    role: user.role,
    studentVerificationStatus: user.studentVerificationStatus,
    ownerVerificationStatus: user.ownerVerificationStatus
  };

  next();
});

// Compatibility alias if another route uses protect.
export const protect = authenticate;

export default authenticate;


import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";

const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      throw new ApiError(
        401,
        "Authentication required",
        "AUTHENTICATION_REQUIRED"
      );
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      throw new ApiError(
        401,
        "Access token is missing",
        "ACCESS_TOKEN_MISSING"
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
        algorithms: ["HS256"],
        issuer: env.JWT_ISSUER
      });
    } catch {
      throw new ApiError(
        401,
        "Access token is invalid or expired",
        "INVALID_ACCESS_TOKEN"
      );
    }

    const user = await User.findById(decoded.sub).select(
      "_id role accountStatus"
    );

    if (!user || user.accountStatus !== "active") {
      throw new ApiError(
        401,
        "User account is not active",
        "ACCOUNT_NOT_ACTIVE"
      );
    }

    req.user = {
      id: user._id.toString(),
      role: user.role
    };

    next();
  } catch (error) {
    next(error);
  }
};

export default authenticate;

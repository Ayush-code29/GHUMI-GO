
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const verifyOrigin = (req, res, next) => {
  const origin = req.get("origin");

  if (!origin || origin !== env.CLIENT_URL) {
    return next(
      new ApiError(
        403,
        "Request origin is not allowed",
        "INVALID_REQUEST_ORIGIN"
      )
    );
  }

  next();
};

export default verifyOrigin;

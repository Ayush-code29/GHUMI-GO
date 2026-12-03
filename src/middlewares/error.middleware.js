import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";
import { env } from "../config/env.js";

const errorMiddleware = (err, req, res, next) => {
  let error = err;

  if (res.headersSent) {
    return next(error);
  }

  // Mongoose validation error
  if (error.name === "ValidationError") {
    error = new ApiError(
      400,
      "Database validation failed",
      "VALIDATION_ERROR",
      Object.values(err.errors).map((item) => ({
        field: item.path,
        message: item.message
      }))
    );
  }

  // MongoDB duplicate key error
  else if (error.code === 11000) {
    const fields = Object.keys(error.keyValue || {});

    error = new ApiError(
      409,
      "A record with this value already exists",
      "DUPLICATE_RESOURCE",
      fields.map((field) => ({
        field,
        message: `${field} already exists`
      }))
    );
  }

  // Invalid MongoDB ObjectId
  else if (error.name === "CastError") {
    error = new ApiError(
      400,
      "Invalid resource identifier",
      "INVALID_ID"
    );
  }

  // Invalid JSON body
  else if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    error = new ApiError(
      400,
      "Invalid JSON request body",
      "INVALID_JSON"
    );
  }

  const statusCode = error.statusCode || 500;

  logger.error(
    {
      err: error,
      method: req.method,
      path: req.originalUrl,
      userId: req.user?.id
    },
    "Request failed"
  );

  const response = {
    success: false,
    message:
      statusCode >= 500 && env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message || "Something went wrong",
    error: {
      code: error.code || "INTERNAL_SERVER_ERROR"
    }
  };

  if (error.details) {
    response.error.details = error.details;
  }

  if (env.NODE_ENV !== "production" && statusCode >= 500) {
    response.error.stack = error.stack;
  }

  return res.status(statusCode).json(response);
};

export default errorMiddleware;
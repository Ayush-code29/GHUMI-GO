
import ApiError from "../utils/ApiError.js";

export const validateBikeBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return next(
      new ApiError(
        400,
        "Bike validation failed",
        "VALIDATION_ERROR",
        result.error.issues
      )
    );
  }

  req.validatedBody = result.data;
  next();
};

export const validateBikeQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    return next(
      new ApiError(
        400,
        "Invalid bike query parameters",
        "VALIDATION_ERROR",
        result.error.issues
      )
    );
  }

  req.validatedQuery = result.data;
  next();
};

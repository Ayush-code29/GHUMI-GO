
import ApiError from "../utils/ApiError.js";
import { ownerApplicationSchema } from "../validators/owner.validator.js";

export const validateOwnerApplication = (req, res, next) => {
  const result = ownerApplicationSchema.safeParse(req.body);

  if (!result.success) {
    return next(
      new ApiError(
        400,
        "Owner application validation failed",
        "VALIDATION_ERROR",
        result.error.issues
      )
    );
  }

  req.validatedBody = result.data;
  next();
};

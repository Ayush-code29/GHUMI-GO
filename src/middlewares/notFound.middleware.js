import ApiError from "../utils/ApiError.js";

const notFoundMiddleware = (req, res, next) => {
  next(
    new ApiError(
      404,
      `Route ${req.method} ${req.originalUrl} not found`,
      "ROUTE_NOT_FOUND"
    )
  );
};

export default notFoundMiddleware;
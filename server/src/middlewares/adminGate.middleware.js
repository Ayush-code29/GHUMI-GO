
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const COOKIE_NAME = "ghumi_admin_gate";

const requireAdminGate = asyncHandler(
  async (req, res, next) => {
    if (
      req.signedCookies?.[COOKIE_NAME] !== "unlocked"
    ) {
      throw new ApiError(
        423,
        "Admin panel is locked. Enter the admin access password first.",
        "ADMIN_PANEL_LOCKED"
      );
    }

    next();
  }
);

export default requireAdminGate;

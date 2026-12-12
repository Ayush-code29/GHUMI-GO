
import { timingSafeEqual } from "node:crypto";

import { env } from "../config/env.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const COOKIE_NAME = "ghumi_admin_gate";
const COOKIE_MAX_AGE = 2 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  signed: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.COOKIE_SAME_SITE,
  path: "/",
  maxAge: COOKIE_MAX_AGE,
});

const safeCompare = (provided, expected) => {
  const providedBuffer = Buffer.from(String(provided));
  const expectedBuffer = Buffer.from(String(expected));

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
};

export const unlock = asyncHandler(async (req, res) => {
  const password = req.body?.password;

  if (
    typeof password !== "string" ||
    !safeCompare(password, env.ADMIN_PANEL_PASSWORD)
  ) {
    throw new ApiError(
      401,
      "Incorrect admin access password",
      "INVALID_ADMIN_PASSWORD"
    );
  }

  res.cookie(
    COOKIE_NAME,
    "unlocked",
    cookieOptions()
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      "Admin panel unlocked",
      { unlocked: true }
    )
  );
});

export const status = asyncHandler(async (req, res) => {
  const unlocked =
    req.signedCookies?.[COOKIE_NAME] === "unlocked";

  return res.status(200).json(
    new ApiResponse(
      200,
      "Admin gate status",
      { unlocked }
    )
  );
});

export const lock = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    ...cookieOptions(),
    maxAge: undefined,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      "Admin panel locked",
      { unlocked: false }
    )
  );
});

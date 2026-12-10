
import { Router } from "express";

import authController from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.middleware.js";
import authenticate from "../middlewares/auth.middleware.js";
import verifyOrigin from "../middlewares/verifyOrigin.middleware.js";

import { authLimiter } from "../middlewares/rateLimit.middleware.js";

import {
  googleLoginSchema
} from "../validators/auth.validator.js";

const router = Router();

// Google login and registration use the same verified identity flow.
router.post(
  "/google",
  authLimiter,
  validate(googleLoginSchema),
  authController.googleLogin
);

// Refresh token is stored in an HTTP-only cookie.
router.post(
  "/refresh",
  verifyOrigin,
  authController.refreshSession
);

router.post(
  "/logout",
  verifyOrigin,
  authController.logout
);

// Current authenticated user.
router.get(
  "/me",
  authenticate,
  authController.getMe
);

export default router;

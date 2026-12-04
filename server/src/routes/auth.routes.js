
import { Router } from "express";

import authController from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.middleware.js";
import authenticate from "../middlewares/auth.middleware.js";
import verifyOrigin from "../middlewares/verifyOrigin.middleware.js";

import {
  googleLoginSchema
} from "../validators/auth.validator.js";

const router = Router();

router.post(
  "/google",
  validate(googleLoginSchema),
  authController.googleLogin
);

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

router.get(
  "/me",
  authenticate,
  authController.getMe
);

export default router;

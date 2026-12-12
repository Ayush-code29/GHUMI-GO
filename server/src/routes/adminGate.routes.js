
import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  unlock,
  status,
  lock,
} from "../controllers/adminGate.controller.js";

import verifyOrigin from "../middlewares/verifyOrigin.middleware.js";

const router = Router();

const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many password attempts. Try again after 15 minutes.",
  },
});

router.post(
  "/unlock",
  verifyOrigin,
  unlockLimiter,
  unlock
);

router.get("/status", status);

router.post(
  "/lock",
  verifyOrigin,
  lock
);

export default router;

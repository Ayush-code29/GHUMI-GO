
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { uploadOwnerDocument } from "../middlewares/upload.middleware.js";
import {
  validateOwnerApplication
} from "../middlewares/ownerValidation.middleware.js";
import {
  ownerApplicationLimiter
} from "../middlewares/ownerRateLimit.middleware.js";
import {
  requireVerifiedOwner
} from "../middlewares/owner.middleware.js";

import {
  applyAsOwner,
  getMyOwnerStatus
} from "../controllers/owner.controller.js";

const router = Router();

// All owner routes require authentication.
router.use(authenticate);

// Submit owner application.
router.post(
  "/apply",
  ownerApplicationLimiter,
  uploadOwnerDocument,
  validateOwnerApplication,
  applyAsOwner
);

// Get current user's owner application status.
router.get("/status", getMyOwnerStatus);

// This route is available only after admin approval.
// It can be used by the frontend to load the approved owner profile.
router.get("/profile", requireVerifiedOwner, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Owner access verified",
    data: {
      userId: req.owner._id,
      role: req.owner.role,
      ownerVerificationStatus: req.owner.ownerVerificationStatus
    }
  });
});

export default router;

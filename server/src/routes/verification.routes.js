
import { Router } from "express";

import authenticate from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  uploadStudentDocument
} from "../middlewares/upload.middleware.js";

import {
  studentVerificationLimiter
} from "../middlewares/rateLimit.middleware.js";

import {
  studentVerificationSchema
} from "../validators/verification.validator.js";

import verificationController from "../controllers/verification.controller.js";

const router = Router();

router.use(authenticate);

router.post(
  "/student",
  studentVerificationLimiter,
  uploadStudentDocument,
  validate(studentVerificationSchema),
  verificationController.submitStudentVerification
);

router.get(
  "/status",
  verificationController.getStudentVerificationStatus
);

export default router;

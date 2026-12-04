
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { requireVerifiedOwner } from "../middlewares/owner.middleware.js";

import { uploadBikeFiles } from "../middlewares/bikeUpload.middleware.js";

import {
  validateBikeBody
} from "../middlewares/bikeValidation.middleware.js";

import {
  createBikeSchema,
  updateBikeSchema,
  bikeAvailabilitySchema
} from "../validators/bike.validator.js";

import {
  createBike,
  getMyBikes,
  getMyBike,
  updateBike,
  updateBikeAvailability,
  deleteBike
} from "../controllers/bike.controller.js";

const router = Router();

router.post(
  "/",
  authenticate,
  requireVerifiedOwner,
  uploadBikeFiles,
  validateBikeBody(createBikeSchema),
  createBike
);

router.get(
  "/owner/my-listings",
  authenticate,
  requireVerifiedOwner,
  getMyBikes
);

router.get(
  "/owner/my-listings/:bikeId",
  authenticate,
  requireVerifiedOwner,
  getMyBike
);

router.patch(
  "/owner/my-listings/:bikeId",
  authenticate,
  requireVerifiedOwner,
  validateBikeBody(updateBikeSchema),
  updateBike
);

router.patch(
  "/owner/my-listings/:bikeId/availability",
  authenticate,
  requireVerifiedOwner,
  validateBikeBody(bikeAvailabilitySchema),
  updateBikeAvailability
);

router.delete(
  "/owner/my-listings/:bikeId",
  authenticate,
  requireVerifiedOwner,
  deleteBike
);

export default router;

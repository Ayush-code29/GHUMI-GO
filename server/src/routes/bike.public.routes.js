
import { Router } from "express";

import {
  validateBikeQuery
} from "../middlewares/bikeValidation.middleware.js";

import {
  bikeListQuerySchema
} from "../validators/bike.validator.js";

import {
  getPublicBikes,
  getPublicBike
} from "../controllers/bike.controller.js";

const router = Router();

router.get(
  "/",
  validateBikeQuery(bikeListQuerySchema),
  getPublicBikes
);

router.get("/:bikeId", getPublicBike);

export default router;

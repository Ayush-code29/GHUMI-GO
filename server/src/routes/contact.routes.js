import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { requireStudentVerified } from "../middlewares/role.middleware.js";

import {
  getBikeContact
} from "../controllers/contact.controller.js";

const router = Router();

router.get(
  "/:bikeId/contact",
  authenticate,
  requireStudentVerified,
  getBikeContact
);

export default router;
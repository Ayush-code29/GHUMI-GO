import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

import {
  userDashboard,
  ownerDashboard
} from "../controllers/dashboard.controller.js";

const router = Router();

router.use(authenticate);

router.get("/user", userDashboard);

router.get(
  "/owner",
  requireRole("owner"),
  ownerDashboard
);

export default router;
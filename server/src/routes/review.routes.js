
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import * as c from "../controllers/review.controller.js";

const router = Router();

router.post("/", authenticate, c.create);

export const publicReviewRoutes = Router();

publicReviewRoutes.get(
  "/reviews/public",
  c.publicReviews
);

publicReviewRoutes.get(
  "/bikes/:bikeId/reviews",
  c.bikeReviews
);

publicReviewRoutes.get(
  "/users/:userId/reviews",
  c.userReviews
);

export default router;

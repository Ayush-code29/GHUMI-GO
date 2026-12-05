import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import { reportSchema } from "../validators/social.validator.js";

import * as c from "../controllers/report.controller.js";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  validate(reportSchema),
  c.create
);

router.get("/my-reports", c.mine);

export default router;
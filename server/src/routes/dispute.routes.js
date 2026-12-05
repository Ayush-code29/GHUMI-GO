import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";

import * as c from "../controllers/dispute.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", c.create);

router.get("/my-disputes", c.mine);

router.get("/:disputeId", c.getOne);

export default router;
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import { messageSchema } from "../validators/social.validator.js";

import * as c from "../controllers/message.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/bookings/:bookingId",
  c.list
);

router.post(
  "/bookings/:bookingId",
  validate(messageSchema),
  c.send
);

router.patch(
  "/:messageId/read",
  c.markRead
);

export default router;
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";

import * as c from "../controllers/notification.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", c.list);

router.get("/unread-count", c.unreadCount);

router.patch("/read-all", c.markAllRead);

router.patch(
  "/:notificationId/read",
  c.markRead
);

export default router;
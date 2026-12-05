import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  requireRole,
  requireStudentVerified
} from "../middlewares/role.middleware.js";

import {
  createBookingSchema,
  bookingIdSchema,
  rejectBookingSchema,
  cancelBookingSchema,
  paymentSchema
} from "../validators/booking.validator.js";

import * as c from "../controllers/booking.controller.js";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  requireStudentVerified,
  validate(createBookingSchema),
  c.createBooking
);

router.get("/my-bookings", c.myBookings);

router.get(
  "/owner",
  requireRole("owner"),
  c.ownerBookings
);

router.get(
  "/:bookingId",
  validate(bookingIdSchema),
  c.getBooking
);

router.patch(
  "/:bookingId/accept",
  requireRole("owner"),
  c.accept
);

router.patch(
  "/:bookingId/reject",
  requireRole("owner"),
  validate(rejectBookingSchema),
  c.reject
);

router.patch(
  "/:bookingId/cancel",
  validate(cancelBookingSchema),
  c.cancel
);

router.patch(
  "/:bookingId/start",
  requireRole("owner"),
  c.start
);

router.patch(
  "/:bookingId/return-request",
  c.requestReturn
);

router.patch(
  "/:bookingId/complete",
  requireRole("owner"),
  c.complete
);

router.patch(
  "/:bookingId/payment",
  requireRole("owner"),
  validate(paymentSchema),
  c.payment
);

router.post(
  "/:bookingId/inspections/handover",
  c.handoverInspection
);

router.post(
  "/:bookingId/inspections/return",
  c.returnInspection
);

router.get(
  "/:bookingId/inspections",
  c.inspections
);

router.patch(
  "/:bookingId/inspections/:inspectionId/confirm",
  c.confirmInspection
);

export default router;
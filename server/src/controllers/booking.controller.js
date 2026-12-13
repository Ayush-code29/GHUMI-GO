
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import * as service from "../services/booking.service.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

const send = (
  res,
  status,
  message,
  data,
  pagination
) =>
  res
    .status(status)
    .json(
      new ApiResponse(
        status,
        message,
        data,
        pagination
      )
    );

export const createBooking = asyncHandler(
  async (req, res) => {
    const booking = await service.createRentalRequest(
      req.user,
      req.validated.body
    );

    // Include owner contact details for the WhatsApp handoff.
    await booking.populate("owner", "name phone");

    return send(
      res,
      201,
      "Rental request created",
      booking
    );
  }
);

export const myBookings = asyncHandler(
  async (req, res) => {
    const { page, limit } = getPagination(req.query);

    const result = await service.getMyBookings(
      req.user.id,
      req.user.role,
      page,
      limit
    );

    return send(
      res,
      200,
      "Rental history fetched",
      result.items,
      paginationMeta(page, limit, result.total)
    );
  }
);

export const ownerBookings = asyncHandler(
  async (req, res) => {
    const { page, limit } = getPagination(req.query);

    const result = await service.getIncomingBookings(
      req.user.id,
      page,
      limit
    );

    return send(
      res,
      200,
      "Incoming rental requests fetched",
      result.items,
      paginationMeta(page, limit, result.total)
    );
  }
);

export const getBooking = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Rental fetched",
      await service.getBookingForUser(
        req.params.bookingId,
        req.user
      )
    )
);

export const accept = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Rental accepted",
      await service.acceptBooking(
        req.params.bookingId,
        req.user.id,
        req.body
      )
    )
);

export const reject = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Rental rejected",
      await service.rejectBooking(
        req.params.bookingId,
        req.user.id,
        req.body.reason
      )
    )
);

export const cancel = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Rental cancelled",
      await service.cancelBooking(
        req.params.bookingId,
        req.user,
        req.body.reason
      )
    )
);

export const start = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Rental started",
      await service.startBooking(
        req.params.bookingId,
        req.user.id
      )
    )
);

export const requestReturn = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Return requested",
      await service.requestReturn(
        req.params.bookingId,
        req.user.id
      )
    )
);

export const complete = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Rental completed",
      await service.completeBooking(
        req.params.bookingId,
        req.user.id
      )
    )
);

export const payment = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Payment record updated",
      await service.recordPayment(
        req.params.bookingId,
        req.user.id,
        req.body
      )
    )
);

export const handoverInspection = asyncHandler(
  async (req, res) =>
    send(
      res,
      201,
      "Handover inspection created",
      await service.createInspection(
        req.params.bookingId,
        req.user,
        "handover",
        req.body
      )
    )
);

export const returnInspection = asyncHandler(
  async (req, res) =>
    send(
      res,
      201,
      "Return inspection created",
      await service.createInspection(
        req.params.bookingId,
        req.user,
        "return",
        req.body
      )
    )
);

export const inspections = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Inspections fetched",
      await service.listInspections(
        req.params.bookingId,
        req.user
      )
    )
);

export const confirmInspection = asyncHandler(
  async (req, res) =>
    send(
      res,
      200,
      "Inspection confirmation saved",
      await service.confirmInspection(
        req.params.bookingId,
        req.params.inspectionId,
        req.user
      )
    )
);


import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import * as service from "../services/booking.service.js";

import OwnerProfile from "../models/OwnerProfile.js";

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

// Create rental request
export const createBooking = asyncHandler(
  async (req, res) => {
    const booking = await service.createRentalRequest(
      req.user,
      req.validated.body
    );

    // Populate owner details from User collection.
    await booking.populate("owner", "name phone");

    if (!booking.owner) {
      throw new ApiError(
        404,
        "Bike owner information could not be found",
        "OWNER_NOT_FOUND"
      );
    }

    // IMPORTANT:
    // During owner onboarding, phone is saved inside
    // OwnerProfile, not necessarily inside User.
    const ownerProfile = await OwnerProfile.findOne({
      user: booking.owner._id,
      status: "verified"
    })
      .select("phone")
      .lean();

    // Prefer verified OwnerProfile phone.
    // Fall back to User.phone if available.
    const ownerPhone =
      ownerProfile?.phone ||
      booking.owner.phone ||
      "";

    // Attach the correct contact number to the populated
    // owner object returned to the frontend.
    booking.owner.phone = ownerPhone;

    return send(
      res,
      201,
      "Rental request created",
      booking
    );
  }
);

// Get current user's bookings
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

// Get incoming owner bookings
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

// Get single booking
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

// Accept booking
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

// Reject booking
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

// Cancel booking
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

// Start rental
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

// Request bike return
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

// Complete rental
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

// Record offline payment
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

// Create handover inspection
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

// Create return inspection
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

// Get booking inspections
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

// Confirm inspection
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

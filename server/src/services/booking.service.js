import mongoose from "mongoose";
import crypto from "node:crypto";

import Booking from "../models/Booking.js";
import Bike from "../models/Bike.js";
import User from "../models/User.js";
import Inspection from "../models/Inspection.js";
import Dispute from "../models/Dispute.js";

import ApiError from "../utils/ApiError.js";

import {
  createBooking,
  findBooking,
  updateBooking,
  listBookings,
  countBookings,
  overlappingBookings
} from "../repositories/booking.repository.js";

import { notifyBooking } from "./notification.service.js";

const id = (value) => String(value?._id || value);

const assertParticipant = (booking, userId) => {
  if (
    ![id(booking.renter), id(booking.owner)].includes(id(userId))
  ) {
    throw new ApiError(
      403,
      "You are not a participant in this rental",
      "BOOKING_FORBIDDEN"
    );
  }
};

const makeNumber = () =>
  `GH-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

const daysBetween = (start, end) =>
  Math.ceil((end.getTime() - start.getTime()) / 86400000);

async function withTransaction(work) {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      result = await work(session);
    });

    return result;
  } finally {
    await session.endSession();
  }
}

export const createRentalRequest = async (user, input) => {
  if (user.studentVerificationStatus !== "verified") {
    throw new ApiError(
      403,
      "Student verification is required",
      "STUDENT_VERIFICATION_REQUIRED"
    );
  }

  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const now = new Date();

  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    start <= now ||
    end <= start
  ) {
    throw new ApiError(
      400,
      "Choose valid future rental dates",
      "INVALID_RENTAL_DATES"
    );
  }

  const days = daysBetween(start, end);

  if (days < 1 || days > 30) {
    throw new ApiError(
      400,
      "Rental duration must be between 1 and 30 days",
      "INVALID_RENTAL_DURATION"
    );
  }

  const bike = await Bike.findOne({
    _id: input.bikeId,
    status: "available",
    verificationStatus: "verified"
  }).populate(
    "owner",
    "accountStatus ownerVerificationStatus phone"
  );

  if (!bike) {
    throw new ApiError(
      404,
      "Bike is not available",
      "BIKE_NOT_AVAILABLE"
    );
  }

  if (id(bike.owner) === id(user.id)) {
    throw new ApiError(
      400,
      "You cannot rent your own bike",
      "OWN_BIKE_RENTAL"
    );
  }

  if (
    !bike.owner ||
    bike.owner.accountStatus !== "active" ||
    bike.owner.ownerVerificationStatus !== "verified"
  ) {
    throw new ApiError(
      409,
      "Bike owner is not eligible",
      "OWNER_NOT_ELIGIBLE"
    );
  }

  const conflict = await overlappingBookings(
    bike._id,
    start,
    end
  );

  if (conflict) {
    throw new ApiError(
      409,
      "Bike has a conflicting confirmed rental",
      "BIKE_DATE_CONFLICT"
    );
  }

  const price = Number(bike.pricePerDay);
  const deposit = Number(bike.securityDeposit || 0);
  const amount = price * days;

  const booking = await createBooking({
    bookingNumber: makeNumber(),
    bike: bike._id,
    renter: user.id,
    owner: id(bike.owner),
    startDate: start,
    endDate: end,
    pickupLocation: input.pickupLocation,
    notes: input.notes,

    pricing: {
      pricePerDay: price,
      numberOfDays: days,
      rentalAmount: amount,
      securityDeposit: deposit,
      platformFee: 0,
      totalAmount: amount + deposit
    },

    status: "requested"
  });

  await notifyBooking(
    booking,
    id(bike.owner),
    "booking_requested",
    "New rental request",
    `A student requested ${bike.brand} ${bike.model}.`
  );

  return booking;
};

export const getBookingForUser = async (bookingId, user) => {
  const booking = await Booking.findById(bookingId)
    .populate("bike", "brand model images location")
    .populate("renter", "name email phone")
    .populate("owner", "name email phone");

  if (!booking) {
    throw new ApiError(
      404,
      "Rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  assertParticipant(booking, user.id);

  return booking;
};

export const getMyBookings = async (
  userId,
  role,
  page,
  limit
) => {
  const filter =
    role === "owner"
      ? { owner: userId }
      : { renter: userId };

  const [items, total] = await Promise.all([
    listBookings(filter, {
      skip: (page - 1) * limit,
      limit
    }),
    countBookings(filter)
  ]);

  return { items, total };
};

export const getIncomingBookings = async (
  userId,
  page,
  limit
) => {
  const filter = {
    owner: userId,
    status: "requested"
  };

  const [items, total] = await Promise.all([
    listBookings(filter, {
      skip: (page - 1) * limit,
      limit
    }),
    countBookings(filter)
  ]);

  return { items, total };
};

export const acceptBooking = async (
  bookingId,
  ownerId,
  agreed = {}
) => {
  const booking = await withTransaction(async (session) => {
    const current = await findBooking(
      {
        _id: bookingId,
        owner: ownerId,
        status: "requested"
      },
      session
    );

    if (!current) {
      throw new ApiError(
        404,
        "Pending rental request not found",
        "BOOKING_NOT_FOUND"
      );
    }

    const conflict = await overlappingBookings(
      current.bike,
      current.startDate,
      current.endDate,
      session
    );

    if (conflict) {
      throw new ApiError(
        409,
        "Another confirmed rental overlaps these dates",
        "BIKE_DATE_CONFLICT"
      );
    }

    const bike = await Bike.findOne({
      _id: current.bike,
      owner: ownerId,
      status: "available",
      verificationStatus: "verified"
    }).session(session);

    if (!bike) {
      throw new ApiError(
        409,
        "Bike is no longer available",
        "BIKE_NOT_AVAILABLE"
      );
    }

    const days = current.pricing.numberOfDays;

    const price =
      agreed.pricePerDay == null
        ? current.pricing.pricePerDay
        : Number(agreed.pricePerDay);

    const deposit =
      agreed.securityDeposit == null
        ? current.pricing.securityDeposit
        : Number(agreed.securityDeposit);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      price > 50000 ||
      !Number.isFinite(deposit) ||
      deposit < 0 ||
      deposit > 500000
    ) {
      throw new ApiError(
        400,
        "Invalid agreed price or deposit",
        "INVALID_PRICING"
      );
    }

    const rentalAmount = price * days;

    const updated = await updateBooking(
      {
        _id: current._id,
        owner: ownerId,
        status: "requested"
      },
      {
        $set: {
          status: "accepted",
          acceptedAt: new Date(),

          agreedPricing: {
            pricePerDay: price,
            numberOfDays: days,
            rentalAmount,
            securityDeposit: deposit,
            totalAmount: rentalAmount + deposit
          }
        }
      },
      session
    );

    if (!updated) {
      throw new ApiError(
        409,
        "Rental request was already processed",
        "BOOKING_STATE_CONFLICT"
      );
    }

    const bikeUpdate = await Bike.updateOne(
      {
        _id: bike._id,
        status: "available"
      },
      {
        $set: { status: "booked" }
      },
      { session }
    );

    if (bikeUpdate.modifiedCount !== 1) {
      throw new ApiError(
        409,
        "Bike availability changed",
        "BIKE_NOT_AVAILABLE"
      );
    }

    return updated;
  });

  await notifyBooking(
    booking,
    booking.renter,
    "booking_accepted",
    "Rental request accepted",
    `Your rental ${booking.bookingNumber} was accepted.`
  );

  return booking;
};

export const rejectBooking = async (
  bookingId,
  ownerId,
  reason
) => {
  const booking = await updateBooking(
    {
      _id: bookingId,
      owner: ownerId,
      status: "requested"
    },
    {
      $set: {
        status: "rejected",
        rejectionReason: reason,
        rejectedAt: new Date()
      }
    }
  );

  if (!booking) {
    throw new ApiError(
      409,
      "Pending rental request not found",
      "BOOKING_STATE_CONFLICT"
    );
  }

  await notifyBooking(
    booking,
    booking.renter,
    "booking_rejected",
    "Rental request rejected",
    `Your rental ${booking.bookingNumber} was rejected.`
  );

  return booking;
};

export const cancelBooking = async (
  bookingId,
  user,
  reason
) => {
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new ApiError(
      404,
      "Rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  const renter = id(booking.renter) === id(user.id);
  const owner = id(booking.owner) === id(user.id);

  if (!renter && !owner) {
    throw new ApiError(
      403,
      "Forbidden",
      "BOOKING_FORBIDDEN"
    );
  }

  if (!["requested", "accepted"].includes(booking.status)) {
    throw new ApiError(
      409,
      "This rental can no longer be cancelled through this action",
      "BOOKING_STATE_CONFLICT"
    );
  }

  const previousStatus = booking.status;

  booking.status = renter
    ? "cancelled_by_renter"
    : "cancelled_by_owner";

  booking.cancellationReason = reason || "Cancelled";
  booking.cancelledAt = new Date();

  await booking.save();

  if (previousStatus === "accepted") {
    await Bike.updateOne(
      {
        _id: booking.bike,
        status: "booked"
      },
      {
        $set: { status: "available" }
      }
    );
  }

  await notifyBooking(
    booking,
    renter ? booking.owner : booking.renter,
    "booking_cancelled",
    "Rental cancelled",
    `Rental ${booking.bookingNumber} was cancelled.`
  );

  return booking;
};

export const startBooking = async (
  bookingId,
  ownerId
) => {
  const handover = await Inspection.findOne({
    booking: bookingId,
    type: "handover",
    status: "confirmed"
  });

  if (!handover) {
    throw new ApiError(
      409,
      "Both parties must confirm handover inspection first",
      "HANDOVER_INSPECTION_REQUIRED"
    );
  }

  const booking = await withTransaction(async (session) => {
    const updated = await updateBooking(
      {
        _id: bookingId,
        owner: ownerId,
        status: "accepted"
      },
      {
        $set: {
          status: "active",
          startedAt: new Date(),
          handoverAt: new Date()
        }
      },
      session
    );

    if (!updated) {
      throw new ApiError(
        409,
        "Only an accepted rental can be started",
        "BOOKING_STATE_CONFLICT"
      );
    }

    const bikeResult = await Bike.updateOne(
      {
        _id: updated.bike,
        owner: ownerId,
        status: "booked"
      },
      {
        $set: { status: "active_rental" }
      },
      { session }
    );

    if (bikeResult.modifiedCount !== 1) {
      throw new ApiError(
        409,
        "Bike state is inconsistent",
        "BIKE_STATE_CONFLICT"
      );
    }

    return updated;
  });

  await notifyBooking(
    booking,
    booking.renter,
    "rental_started",
    "Rental started",
    `Rental ${booking.bookingNumber} has started.`
  );

  return booking;
};

export const requestReturn = async (
  bookingId,
  renterId
) => {
  const booking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      renter: renterId,
      status: "active"
    },
    {
      $set: {
        status: "return_requested",
        returnRequestedAt: new Date()
      }
    },
    { new: true }
  );

  if (!booking) {
    throw new ApiError(
      409,
      "Active rental not found",
      "BOOKING_STATE_CONFLICT"
    );
  }

  await notifyBooking(
    booking,
    booking.owner,
    "return_requested",
    "Bike return requested",
    `Renter requested return for ${booking.bookingNumber}.`
  );

  return booking;
};

export const completeBooking = async (
  bookingId,
  ownerId
) => {
  const returnInspection = await Inspection.findOne({
    booking: bookingId,
    type: "return",
    status: "confirmed"
  });

  if (!returnInspection) {
    throw new ApiError(
      409,
      "Both parties must confirm return inspection first",
      "RETURN_INSPECTION_REQUIRED"
    );
  }

  const booking = await withTransaction(async (session) => {
    const updated = await updateBooking(
      {
        _id: bookingId,
        owner: ownerId,
        status: "return_requested"
      },
      {
        $set: {
          status: "completed",
          completedAt: new Date()
        }
      },
      session
    );

    if (!updated) {
      throw new ApiError(
        409,
        "Return request not found",
        "BOOKING_STATE_CONFLICT"
      );
    }

    const openDispute = await Dispute.exists({
      booking: updated._id,
      status: {
        $in: ["open", "under_review"]
      }
    }).session(session);

    if (openDispute) {
      throw new ApiError(
        409,
        "Resolve open dispute before completing rental",
        "OPEN_DISPUTE"
      );
    }

    await Bike.updateOne(
      {
        _id: updated.bike,
        status: {
          $in: ["booked", "active_rental"]
        }
      },
      {
        $set: { status: "available" },
        $inc: { totalRentals: 1 }
      },
      { session }
    );

    return updated;
  });

  await notifyBooking(
    booking,
    booking.renter,
    "rental_completed",
    "Rental completed",
    `Rental ${booking.bookingNumber} is completed.`
  );

  return booking;
};

export const recordPayment = async (
  bookingId,
  ownerId,
  input
) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    owner: ownerId
  });

  if (!booking) {
    throw new ApiError(
      404,
      "Rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  if (
    [
      "requested",
      "rejected",
      "cancelled_by_renter",
      "cancelled_by_owner",
      "cancelled_by_admin"
    ].includes(booking.status)
  ) {
    throw new ApiError(
      409,
      "Payment cannot be recorded for this rental",
      "PAYMENT_NOT_ALLOWED"
    );
  }

  const payment = booking.payment || {};

  const rentalOutstanding = Math.max(
    0,
    (booking.agreedPricing?.rentalAmount ??
      booking.pricing.rentalAmount) -
      (payment.rentalAmountReceived || 0)
  );

  const depositOutstanding = Math.max(
    0,
    (booking.agreedPricing?.securityDeposit ??
      booking.pricing.securityDeposit) -
      (payment.depositReceived || 0)
  );

  const rentalReceived = input.rentalAmountReceived || 0;
  const depositReceived = input.depositReceived || 0;
  const depositReturned = input.depositReturned || 0;

  if (
    rentalReceived > rentalOutstanding ||
    depositReceived > depositOutstanding ||
    depositReturned >
      Math.max(
        0,
        (payment.depositReceived || 0) -
          (payment.depositReturned || 0)
      )
  ) {
    throw new ApiError(
      400,
      "Payment amount exceeds outstanding balance",
      "PAYMENT_AMOUNT_INVALID"
    );
  }

  payment.method = input.method;

  payment.rentalAmountReceived =
    (payment.rentalAmountReceived || 0) +
    rentalReceived;

  payment.depositReceived =
    (payment.depositReceived || 0) +
    depositReceived;

  payment.depositReturned =
    (payment.depositReturned || 0) +
    depositReturned;

  payment.recordedBy = ownerId;

  payment.receivedAt =
    rentalReceived + depositReceived > 0
      ? new Date()
      : payment.receivedAt;

  payment.reference = input.reference;
  payment.note = input.note;

  const due =
    booking.agreedPricing?.rentalAmount ??
    booking.pricing.rentalAmount;

  payment.status =
    payment.rentalAmountReceived >= due
      ? "paid"
      : payment.rentalAmountReceived > 0
        ? "partially_paid"
        : "pending";

  booking.payment = payment;

  await booking.save();

  await notifyBooking(
    booking,
    booking.renter,
    "payment_updated",
    "Payment record updated",
    `Owner updated payment information for ${booking.bookingNumber}.`
  );

  return booking;
};

export const createInspection = async (
  bookingId,
  user,
  type,
  input
) => {
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new ApiError(
      404,
      "Rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  assertParticipant(booking, user.id);

  if (
    type === "handover" &&
    !["accepted", "handover", "active"].includes(
      booking.status
    )
  ) {
    throw new ApiError(
      409,
      "Handover inspection is not allowed now",
      "INSPECTION_STATE_CONFLICT"
    );
  }

  if (
    type === "return" &&
    !["active", "return_requested"].includes(
      booking.status
    )
  ) {
    throw new ApiError(
      409,
      "Return inspection is not allowed now",
      "INSPECTION_STATE_CONFLICT"
    );
  }

  const inspection = await Inspection.create({
    booking: bookingId,
    type,
    odometerReading: input.odometerReading,
    fuelLevel: input.fuelLevel,
    condition: input.condition || {},
    notes: input.notes,
    createdBy: user.id,
    status: "pending"
  });

  return inspection;
};

export const listInspections = async (
  bookingId,
  user
) => {
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new ApiError(
      404,
      "Rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  assertParticipant(booking, user.id);

  return Inspection.find({
    booking: bookingId
  })
    .sort({ createdAt: 1 })
    .lean();
};

export const confirmInspection = async (
  bookingId,
  inspectionId,
  user
) => {
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new ApiError(
      404,
      "Rental not found",
      "BOOKING_NOT_FOUND"
    );
  }

  assertParticipant(booking, user.id);

  const inspection = await Inspection.findOne({
    _id: inspectionId,
    booking: bookingId
  });

  if (!inspection) {
    throw new ApiError(
      404,
      "Inspection not found",
      "INSPECTION_NOT_FOUND"
    );
  }

  if (String(booking.renter) === id(user.id)) {
    inspection.renterConfirmedAt = new Date();
  } else {
    inspection.ownerConfirmedAt = new Date();
  }

  if (
    inspection.renterConfirmedAt &&
    inspection.ownerConfirmedAt
  ) {
    inspection.status = "confirmed";
  }

  await inspection.save();

  return inspection;
};
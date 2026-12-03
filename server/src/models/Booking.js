import mongoose from "mongoose";
import { BOOKING_STATUS } from "../utils/constants.js";

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      required: true,
      unique: true
    },

    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bike",
      required: true
    },

    renter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    pickupLocation: {
      type: String,
      required: true,
      maxlength: 300
    },

    notes: {
      type: String,
      maxlength: 1000
    },

    pricing: {
      pricePerDay: {
        type: Number,
        required: true,
        min: 0
      },

      numberOfDays: {
        type: Number,
        required: true,
        min: 1
      },

      rentalAmount: {
        type: Number,
        required: true,
        min: 0
      },

      securityDeposit: {
        type: Number,
        required: true,
        min: 0
      },

      platformFee: {
        type: Number,
        default: 0,
        min: 0
      },

      totalAmount: {
        type: Number,
        required: true,
        min: 0
      }
    },

    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.REQUESTED,
      index: true
    },

    rejectionReason: String,

    cancellationReason: String,

    acceptedAt: Date,
    rejectedAt: Date,
    startedAt: Date,
    completedAt: Date,
    cancelledAt: Date
  },
  {
    timestamps: true
  }
);

bookingSchema.index({ renter: 1, status: 1, createdAt: -1 });
bookingSchema.index({ owner: 1, status: 1, createdAt: -1 });
bookingSchema.index({ bike: 1, startDate: 1, endDate: 1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
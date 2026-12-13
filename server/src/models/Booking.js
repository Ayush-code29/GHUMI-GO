
import mongoose from "mongoose";
import { BOOKING_STATUS } from "../utils/constants.js";

const paymentSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      enum: ["cash", "upi", "other"],
      default: "cash"
    },

    status: {
      type: String,
      enum: [
        "pending",
        "partially_paid",
        "paid",
        "refunded",
        "partially_refunded"
      ],
      default: "pending"
    },

    rentalAmountReceived: {
      type: Number,
      default: 0,
      min: 0
    },

    depositReceived: {
      type: Number,
      default: 0,
      min: 0
    },

    depositReturned: {
      type: Number,
      default: 0,
      min: 0
    },

    receivedAt: Date,

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    reference: {
      type: String,
      maxlength: 120
    },

    note: {
      type: String,
      maxlength: 500
    }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bike",
      required: true,
      index: true
    },

    renter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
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
      trim: true,
      maxlength: 300
    },

    notes: {
      type: String,
      trim: true,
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

    agreedPricing: {
      pricePerDay: Number,
      numberOfDays: Number,
      rentalAmount: Number,
      securityDeposit: Number,
      totalAmount: Number
    },

    payment: {
      type: paymentSchema,
      default: () => ({})
    },

    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.REQUESTED,
      index: true
    },

    rejectionReason: {
      type: String,
      maxlength: 500
    },

    cancellationReason: {
      type: String,
      maxlength: 500
    },

    acceptedAt: Date,
    rejectedAt: Date,
    handoverAt: Date,
    startedAt: Date,
    returnRequestedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    disputedAt: Date
  },
  {
    timestamps: true
  }
);

bookingSchema.index({
  renter: 1,
  status: 1,
  createdAt: -1
});

bookingSchema.index({
  owner: 1,
  status: 1,
  createdAt: -1
});

bookingSchema.index({
  bike: 1,
  status: 1,
  startDate: 1,
  endDate: 1
});

// Mongoose validation middleware.
// Do not use next() here.
bookingSchema.pre("validate", function () {
  if (
    this.startDate &&
    this.endDate &&
    this.endDate <= this.startDate
  ) {
    this.invalidate(
      "endDate",
      "End date must be after start date"
    );
  }
});

export default mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);

import mongoose from "mongoose";
import {
  BIKE_STATUS,
  BIKE_TYPES,
  FUEL_TYPES,
  TRANSMISSION_TYPES,
  VERIFICATION_STATUS
} from "../utils/constants.js";

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const bikeSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    brand: {
      type: String,
      required: true,
      trim: true
    },

    model: {
      type: String,
      required: true,
      trim: true
    },

    registrationNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      unique: true,
      select: false
    },

    modelYear: {
      type: Number,
      required: true,
      min: 1990,
      max: 2100
    },

    bikeType: {
      type: String,
      enum: Object.values(BIKE_TYPES),
      required: true
    },

    fuelType: {
      type: String,
      enum: Object.values(FUEL_TYPES),
      required: true
    },

    transmission: {
      type: String,
      enum: Object.values(TRANSMISSION_TYPES),
      required: true
    },

    pricePerDay: {
      type: Number,
      required: true,
      min: 1
    },

    securityDeposit: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },

    description: {
      type: String,
      required: true,
      maxlength: 2000
    },

    location: {
      campus: {
        type: String,
        required: true,
        trim: true
      },
      area: {
        type: String,
        trim: true
      },
      pickupInstructions: {
        type: String,
        maxlength: 500
      }
    },

    features: [{
      type: String,
      trim: true
    }],

    images: {
      type: [imageSchema],
      validate: {
        validator: (images) => images.length >= 1 && images.length <= 10,
        message: "A bike must have between 1 and 10 images"
      }
    },

    documents: {
      rcDocument: {
        url: { type: String, select: false },
        publicId: { type: String, select: false }
      }
    },

    status: {
      type: String,
      enum: Object.values(BIKE_STATUS),
      default: BIKE_STATUS.PENDING_APPROVAL,
      index: true
    },

    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      index: true
    },

    rejectionReason: {
      type: String,
      maxlength: 500
    },

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    totalReviews: {
      type: Number,
      default: 0,
      min: 0
    },

    totalRentals: {
      type: Number,
      default: 0,
      min: 0
    },

    approvedAt: Date,

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

bikeSchema.index({ status: 1, verificationStatus: 1, pricePerDay: 1 });
bikeSchema.index({ owner: 1, status: 1 });
bikeSchema.index({ brand: "text", model: "text", description: "text" });
bikeSchema.index({ "location.campus": 1, status: 1 });

const Bike = mongoose.model("Bike", bikeSchema);

export default Bike;
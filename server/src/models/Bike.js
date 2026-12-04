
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
      required: true,
      select: false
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
      trim: true,
      maxlength: 60
    },

    model: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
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
      max: new Date().getFullYear() + 1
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
      min: 1,
      max: 50000
    },

    securityDeposit: {
      type: Number,
      required: true,
      min: 0,
      max: 500000,
      default: 0
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000
    },

    location: {
      campus: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
      },
      area: {
        type: String,
        trim: true,
        maxlength: 120
      },
      pickupInstructions: {
        type: String,
        trim: true,
        maxlength: 500
      }
    },

    features: {
      type: [{
        type: String,
        trim: true,
        maxlength: 40
      }],
      default: [],
      validate: {
        validator: (items) => items.length <= 20,
        message: "Maximum 20 bike features are allowed"
      }
    },

    images: {
      type: [imageSchema],
      validate: {
        validator: (images) => images.length >= 1 && images.length <= 10,
        message: "A bike must have between 1 and 10 images"
      }
    },

    // The actual private RC file is stored in Verification.
    rcVerification: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Verification"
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
      maxlength: 500,
      default: null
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

bikeSchema.index({
  status: 1,
  verificationStatus: 1,
  pricePerDay: 1
});

bikeSchema.index({ owner: 1, status: 1 });

bikeSchema.index({
  brand: "text",
  model: "text",
  description: "text"
});

bikeSchema.index({
  "location.campus": 1,
  status: 1
});

const Bike = mongoose.model("Bike", bikeSchema);

export default Bike;

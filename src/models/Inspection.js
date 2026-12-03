import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      required: true
    },
    description: String
  },
  { _id: false }
);

const inspectionSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },

    type: {
      type: String,
      enum: ["handover", "return"],
      required: true
    },

    odometerReading: {
      type: Number,
      required: true,
      min: 0
    },

    fuelLevel: {
      type: String,
      enum: ["empty", "quarter", "half", "three_quarters", "full"],
      required: true
    },

    condition: {
      body: String,
      scratches: String,
      lights: Boolean,
      brakes: Boolean,
      mirrors: Boolean,
      tyres: Boolean,
      otherDamage: String
    },

    photos: [photoSchema],

    notes: {
      type: String,
      maxlength: 2000
    },

    renterConfirmedAt: Date,

    ownerConfirmedAt: Date,

    status: {
      type: String,
      enum: ["pending", "confirmed", "disputed"],
      default: "pending"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

inspectionSchema.index(
  { booking: 1, type: 1 },
  { unique: true }
);

const Inspection = mongoose.model("Inspection", inspectionSchema);

export default Inspection;
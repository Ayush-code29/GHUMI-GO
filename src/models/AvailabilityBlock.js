import mongoose from "mongoose";

const availabilityBlockSchema = new mongoose.Schema(
  {
    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bike",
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

    reason: {
      type: String,
      enum: ["personal", "maintenance", "other"],
      default: "personal"
    },

    notes: {
      type: String,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
);

availabilityBlockSchema.index({ bike: 1, startDate: 1, endDate: 1 });
availabilityBlockSchema.index({ owner: 1, startDate: 1 });

const AvailabilityBlock = mongoose.model(
  "AvailabilityBlock",
  availabilityBlockSchema
);

export default AvailabilityBlock;
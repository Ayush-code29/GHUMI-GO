import mongoose from "mongoose";
import {
  DISPUTE_STATUS,
  DISPUTE_TYPES
} from "../utils/constants.js";

const evidenceSchema = new mongoose.Schema(
  {
    url: String,
    publicId: String,
    description: String
  },
  { _id: false }
);

const disputeSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true
    },

    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    againstUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    type: {
      type: String,
      enum: Object.values(DISPUTE_TYPES),
      required: true
    },

    description: {
      type: String,
      required: true,
      maxlength: 3000
    },

    evidence: [evidenceSchema],

    status: {
      type: String,
      enum: Object.values(DISPUTE_STATUS),
      default: DISPUTE_STATUS.OPEN,
      index: true
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    adminDecision: {
      type: String,
      maxlength: 2000
    },

    resolution: {
      type: String,
      maxlength: 2000
    },

    resolvedAt: Date
  },
  {
    timestamps: true
  }
);

disputeSchema.index({ status: 1, createdAt: -1 });
disputeSchema.index({ raisedBy: 1, createdAt: -1 });
disputeSchema.index({ againstUser: 1, createdAt: -1 });

const Dispute = mongoose.model("Dispute", disputeSchema);

export default Dispute;
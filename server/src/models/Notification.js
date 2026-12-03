import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    type: {
      type: String,
      required: true
    },

    title: {
      type: String,
      required: true,
      maxlength: 150
    },

    message: {
      type: String,
      required: true,
      maxlength: 500
    },

    relatedEntity: {
      entityType: {
        type: String,
        enum: [
          "booking",
          "bike",
          "verification",
          "dispute",
          "message"
        ]
      },

      entityId: mongoose.Schema.Types.ObjectId
    },

    readAt: Date
  },
  {
    timestamps: true
  }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, readAt: 1 });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
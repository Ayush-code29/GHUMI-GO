import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    content: {
      type: String,
      trim: true,
      maxlength: 3000
    },

    attachments: [{
      url: String,
      publicId: String,
      resourceType: String
    }],

    readAt: Date
  },
  {
    timestamps: true
  }
);

messageSchema.index({ booking: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, readAt: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;
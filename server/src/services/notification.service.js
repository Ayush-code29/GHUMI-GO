import Notification from "../models/Notification.js";

export const createNotification = async ({
  user,
  type,
  title,
  message,
  entityType,
  entityId
}) => {
  try {
    return await Notification.create({
      user,
      type,
      title,
      message,
      relatedEntity: entityType
        ? { entityType, entityId }
        : undefined
    });
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

export const notifyBooking = (
  booking,
  recipient,
  type,
  title,
  message
) =>
  createNotification({
    user: recipient,
    type,
    title,
    message,
    entityType: "booking",
    entityId: booking._id
  });
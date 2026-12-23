import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: [
        "NEW_REQUEST",
        "REQUEST_APPROVED",
        "REQUEST_REJECTED",
        "PICKUP_SCHEDULED",
        "WASTE_COLLECTED",
        "PAYMENT_COMPLETED",
        "RECYCLING_COMPLETED",
        "GENERAL",
      ],
      default: "GENERAL",
    },
    link: { type: String, default: "", trim: true },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Notification =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);

export async function createNotification({
  userId,
  title,
  message,
  type = "GENERAL",
  link = "",
}) {
  if (!userId) return null;
  try {
    return await Notification.create({
      userId,
      title,
      message,
      type,
      link,
    });
  } catch {
    return null;
  }
}

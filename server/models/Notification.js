import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["order", "weather", "reminder"], required: true },
    message: { type: String, required: true },
    link: { type: String, default: "" },
    relatedItem: { type: mongoose.Schema.Types.ObjectId, ref: "ClosetItem" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
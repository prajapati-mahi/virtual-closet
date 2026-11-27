import mongoose from "mongoose";

const calendarEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, required: true, index: true },
    title: { type: String, required: true, trim: true },
    occasion: {
      type: String,
      enum: ["work", "casual", "party", "formal", "gym", "travel", "date", "other"],
      default: "casual",
    },
    outfitItems: [{ type: mongoose.Schema.Types.ObjectId, ref: "ClosetItem" }],
    notes: { type: String, default: "" },
    weatherSnapshot: {
      temp: { type: Number },
      condition: { type: String },
      icon: { type: String },
    },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

calendarEventSchema.index({ user: 1, date: 1 });

export default mongoose.model("CalendarEvent", calendarEventSchema);

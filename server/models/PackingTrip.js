import mongoose from "mongoose";

const packingTripSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    destination: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    durationDays: { type: Number, default: 3 },
    tripType: {
      type: String,
      enum: ["business", "vacation", "weekend", "adventure", "wedding", "general"],
      default: "vacation",
    },
    weatherForecast: {
      avgTemp: { type: Number, default: 22 },
      condition: { type: String, default: "Sunny" },
      rainChance: { type: Number, default: 10 },
      recommendation: { type: String, default: "" },
    },
    packedItems: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "ClosetItem" },
        category: { type: String },
        isPacked: { type: Boolean, default: false },
        customName: { type: String },
      },
    ],
    dailyOutfits: [
      {
        day: { type: Number },
        date: { type: Date },
        items: [{ type: mongoose.Schema.Types.ObjectId, ref: "ClosetItem" }],
        activityNote: { type: String, default: "" },
      },
    ],
    checklist: [
      {
        title: { type: String, required: true },
        category: { type: String, default: "essentials" },
        checked: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("PackingTrip", packingTripSchema);

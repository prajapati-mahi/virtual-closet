import mongoose from "mongoose";

const outfitHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "ClosetItem" }],
    occasion: { type: String, default: "casual" },
    season: { type: String, default: "all" },
    harmonyScore: { type: Number, default: 85 },
    weatherScore: { type: Number, default: 90 },
    occasionScore: { type: Number, default: 90 },
    styleNote: { type: String, default: "" },
    wornAt: { type: Date, default: Date.now, index: true },
    userRating: { type: Number, min: 1, max: 5, default: null },
    isSaved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("OutfitHistory", outfitHistorySchema);

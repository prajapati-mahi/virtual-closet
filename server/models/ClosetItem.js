import mongoose from "mongoose";

const closetItemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    source: { type: String, enum: ["purchase", "upload"], required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, // set only if source === "purchase"
    name: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["top", "bottom", "outerwear", "footwear", "accessory"],
    },
    color: { type: String, default: "unknown" },
    season: [{ type: String, enum: ["spring", "summer", "fall", "winter", "all"] }],
    occasion: [{ type: String, enum: ["casual", "formal", "party", "work", "gym", "travel"] }],
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    isFavorite: { type: Boolean, default: false },
    wornCount: { type: Number, default: 0 },
    lastWornAt: { type: Date, default: null },
    price: { type: Number, default: null }, // set only for source: "purchase" — used for cost-per-wear
  },
  { timestamps: true }
);

export default mongoose.model("ClosetItem", closetItemSchema);
import mongoose from "mongoose";

const closetItemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    source: { type: String, enum: ["purchase", "upload"], required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["top", "bottom", "outerwear", "footwear", "accessory", "dress"],
    },
    color: { type: String, default: "unknown" },
    colorHex: { type: String, default: "#888888" },
    
    // AI Preprocessed Metadata
    fit: {
      type: String,
      enum: ["oversized", "regular", "slim", "relaxed", "tailored", ""],
      default: "regular",
    },
    sleeveLength: {
      type: String,
      enum: ["short", "long", "sleeveless", "three-quarter", "not-applicable", ""],
      default: "short",
    },
    fabric: {
      type: String,
      enum: ["cotton", "denim", "silk", "wool", "linen", "leather", "polyester", "knitwear", "synthetic", "other"],
      default: "cotton",
    },
    pattern: {
      type: String,
      enum: ["solid", "striped", "floral", "plaid", "printed", "checkered", "graphic", "polka-dot", "other"],
      default: "solid",
    },
    season: [{ type: String, enum: ["spring", "summer", "fall", "winter", "all"] }],
    occasion: [{ type: String, enum: ["casual", "formal", "party", "work", "gym", "travel", "streetwear"] }],
    
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    
    // Organization & Usage tracking
    brand: { type: String, default: "Custom" },
    collectionName: { type: String, default: "Main" },
    isFavorite: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    wornCount: { type: Number, default: 0 },
    lastWornAt: { type: Date, default: null },
    price: { type: Number, default: null }, // for cost-per-wear
    
    autoDetectedMetadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

closetItemSchema.index({ owner: 1, category: 1 });
closetItemSchema.index({ owner: 1, isFavorite: 1 });
closetItemSchema.index({ owner: 1, isArchived: 1 });

export default mongoose.model("ClosetItem", closetItemSchema);
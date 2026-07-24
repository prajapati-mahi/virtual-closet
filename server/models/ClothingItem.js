import mongoose from "mongoose";

const clothingItemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["top", "bottom", "outerwear", "footwear", "accessory"],
    },
    color: { type: String, default: "" },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, required: true }, // needed to delete from Cloudinary later
  },
  { timestamps: true }
);

export default mongoose.model("ClothingItem", clothingItemSchema);
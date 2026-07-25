import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true }, // in INR
    category: {
      type: String,
      required: true,
      enum: ["top", "bottom", "outerwear", "footwear", "accessory"],
    },
    gender: {
      type: String,
      enum: ["men", "women", "unisex"],
      default: "unisex",
    },
    color: { type: String, default: "" },
    sizes: [{ type: String, enum: ["XS", "S", "M", "L", "XL", "XXL"] }],
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    stock: { type: Number, default: 20 },
    sourceDatasetId: { type: String, default: "" }, // traceability back to the Kaggle row
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text" });

export default mongoose.model("Product", productSchema);
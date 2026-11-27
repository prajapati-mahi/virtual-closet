import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true }, // in INR
    originalPrice: { type: Number },
    category: {
      type: String,
      required: true,
      enum: ["top", "bottom", "outerwear", "footwear", "accessory", "dress"],
    },
    gender: {
      type: String,
      enum: ["men", "women", "unisex"],
      default: "unisex",
    },
    color: { type: String, default: "" },
    colorHex: { type: String, default: "#000000" },
    fabric: { type: String, default: "Cotton" },
    brand: { type: String, default: "Aura Studio" },
    sizes: [{ type: String }],
    
    // Size Chart mapping in cm for AI size prediction
    sizeChart: {
      XS: { chest: Number, waist: Number, hip: Number, length: Number },
      S: { chest: Number, waist: Number, hip: Number, length: Number },
      M: { chest: Number, waist: Number, hip: Number, length: Number },
      L: { chest: Number, waist: Number, hip: Number, length: Number },
      XL: { chest: Number, waist: Number, hip: Number, length: Number },
      XXL: { chest: Number, waist: Number, hip: Number, length: Number },
    },
    
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    additionalImages: [{ type: String }],
    stock: { type: Number, default: 20 },
    rating: { type: Number, default: 4.5 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    sourceDatasetId: { type: String, default: "" },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", brand: "text", color: "text" });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ rating: -1 });

export default mongoose.model("Product", productSchema);
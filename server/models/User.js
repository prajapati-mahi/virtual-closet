import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String }, // no longer required — Google users won't have one
    googleId: { type: String, unique: true, sparse: true }, // sparse: allows many nulls without unique-index conflicts
    avatarUrl: { type: String, default: "" },
    heightCm: { type: Number, default: null },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    preferences: {
      preferredCategories: [
        { type: String, enum: ["top", "bottom", "outerwear", "footwear", "accessory"] },
      ],
      favoriteColors: [{ type: String }],
      stylePreference: {
        type: String,
        enum: ["casual", "formal", "streetwear", "minimalist", "athleisure", ""],
        default: "",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
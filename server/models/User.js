import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String }, // Optional for Google OAuth accounts
    googleId: { type: String, unique: true, sparse: true },
    avatarUrl: { type: String, default: "" },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },

    // Physical Attributes & Styling Profile
    heightCm: { type: Number, default: null },
    weightKg: { type: Number, default: null },
    gender: { type: String, enum: ["women", "men", "unisex", "non-binary", ""], default: "" },
    age: { type: Number, default: null },
    skinTone: {
      type: String,
      enum: ["fair", "light", "medium", "tan", "deep", "rich", ""],
      default: "medium",
    },

    // Sizing & Preferences
    sizes: {
      top: { type: String, default: "M" },
      bottom: { type: String, default: "32" },
      shoe: { type: String, default: "8" },
      fitPreference: {
        type: String,
        enum: ["tight", "regular", "oversized", "slim"],
        default: "regular",
      },
    },

    preferences: {
      preferredCategories: [
        { type: String, enum: ["top", "bottom", "outerwear", "footwear", "accessory", "dress"] },
      ],
      favoriteColors: [{ type: String }],
      stylePreference: {
        type: String,
        enum: ["casual", "formal", "streetwear", "minimalist", "athleisure", "vintage", "boho", ""],
        default: "casual",
      },
      budgetTier: {
        type: String,
        enum: ["budget", "mid-range", "luxury", "all"],
        default: "mid-range",
      },
    },

    // Authentication Recovery
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    otpCode: { type: String, default: null },
    otpExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
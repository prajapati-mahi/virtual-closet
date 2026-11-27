import mongoose from "mongoose";

const measurementSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    heightCm: { type: Number, required: true },
    weightKg: { type: Number, default: null },
    gender: { type: String, enum: ["women", "men", "unisex", "other"], default: "unisex" },
    
    // Core Extracted Dimensions (in cm)
    shoulderWidthCm: { type: Number, required: true },
    chestCircumferenceCm: { type: Number, required: true },
    waistCircumferenceCm: { type: Number, required: true },
    hipCircumferenceCm: { type: Number, required: true },
    inseamLengthCm: { type: Number, required: true },
    sleeveLengthCm: { type: Number, required: true },
    neckToWaistCm: { type: Number, default: null },
    
    // Detection Confidence & Images
    confidenceScore: { type: Number, default: 85 }, // percentage (0-100)
    frontImageUrl: { type: String, default: "" },
    sideImageUrl: { type: String, default: "" },
    isCalibrated: { type: Boolean, default: true },
    manualAdjustmentsMade: { type: Boolean, default: false },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Measurement", measurementSchema);

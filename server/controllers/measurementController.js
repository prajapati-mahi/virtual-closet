import Measurement from "../models/Measurement.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { predictSize } from "../services/sizeRecommendationService.js";

/**
 * Save or Update Body Measurements
 */
export async function saveMeasurements(req, res) {
  try {
    const {
      heightCm,
      weightKg,
      gender,
      shoulderWidthCm,
      chestCircumferenceCm,
      waistCircumferenceCm,
      hipCircumferenceCm,
      inseamLengthCm,
      sleeveLengthCm,
      neckToWaistCm,
      confidenceScore = 85,
      frontImageUrl = "",
      sideImageUrl = "",
      manualAdjustmentsMade = false,
      notes = "",
    } = req.body;

    if (!heightCm || !shoulderWidthCm || !chestCircumferenceCm || !waistCircumferenceCm) {
      return res.status(400).json({ message: "Essential measurement dimensions are required" });
    }

    const measurement = await Measurement.create({
      user: req.user._id,
      heightCm: Number(heightCm),
      weightKg: weightKg ? Number(weightKg) : null,
      gender: gender || req.user.gender || "unisex",
      shoulderWidthCm: Number(shoulderWidthCm),
      chestCircumferenceCm: Number(chestCircumferenceCm),
      waistCircumferenceCm: Number(waistCircumferenceCm),
      hipCircumferenceCm: Number(hipCircumferenceCm),
      inseamLengthCm: Number(inseamLengthCm),
      sleeveLengthCm: Number(sleeveLengthCm),
      neckToWaistCm: neckToWaistCm ? Number(neckToWaistCm) : null,
      confidenceScore: Number(confidenceScore),
      frontImageUrl,
      sideImageUrl,
      manualAdjustmentsMade,
      notes,
    });

    // Update height on User model for quick reference
    await User.findByIdAndUpdate(req.user._id, {
      heightCm: Number(heightCm),
      weightKg: weightKg ? Number(weightKg) : req.user.weightKg,
    });

    res.status(201).json(measurement);
  } catch (err) {
    res.status(500).json({ message: "Failed to save body measurements", error: err.message });
  }
}

/**
 * Get User's Latest Measurements
 */
export async function getLatestMeasurements(req, res) {
  try {
    const measurement = await Measurement.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    if (!measurement) {
      // Fallback default estimation from height if present
      const height = req.user.heightCm || 175;
      return res.json({
        isEstimated: true,
        heightCm: height,
        shoulderWidthCm: Math.round(height * 0.25),
        chestCircumferenceCm: Math.round(height * 0.55),
        waistCircumferenceCm: Math.round(height * 0.46),
        hipCircumferenceCm: Math.round(height * 0.56),
        inseamLengthCm: Math.round(height * 0.45),
        sleeveLengthCm: Math.round(height * 0.35),
        confidenceScore: 65,
      });
    }

    res.json(measurement);
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve measurements", error: err.message });
  }
}

/**
 * AI Size Recommendation for a Product
 */
export async function getProductSizeRecommendation(req, res) {
  try {
    const { productId, fitPreference } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const measurement = await Measurement.findOne({ user: req.user._id }).sort({ createdAt: -1 });

    const prediction = predictSize(
      measurement || {
        heightCm: req.user.heightCm || 175,
        chestCircumferenceCm: 96,
        waistCircumferenceCm: 80,
        hipCircumferenceCm: 98,
      },
      product,
      fitPreference || req.user.sizes?.fitPreference || "regular"
    );

    res.json(prediction);
  } catch (err) {
    res.status(500).json({ message: "Failed to calculate size recommendation", error: err.message });
  }
}

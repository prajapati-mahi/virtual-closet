/**
 * AI Size Recommendation Service
 * Analyzes body measurements against garment size charts and fit preferences.
 */

const DEFAULT_STANDARD_SIZE_CHART = {
  XS: { chest: 86, waist: 71, hip: 88, length: 66 },
  S: { chest: 92, waist: 76, hip: 94, length: 68 },
  M: { chest: 98, waist: 82, hip: 100, length: 70 },
  L: { chest: 104, waist: 88, hip: 106, length: 72 },
  XL: { chest: 112, waist: 96, hip: 114, length: 74 },
  XXL: { chest: 120, waist: 104, hip: 122, length: 76 },
};

export function predictSize(measurements, product, fitPreference = "regular") {
  if (!measurements) {
    return {
      recommendedSize: "M",
      confidence: 70,
      fitType: "Regular Fit",
      explanation: "Standard size M estimated based on typical proportions. Upload measurements for precise fit.",
      breakdown: { chest: "Standard", waist: "Standard", hip: "Standard" },
    };
  }

  const {
    chestCircumferenceCm = 96,
    waistCircumferenceCm = 80,
    hipCircumferenceCm = 98,
    heightCm = 175,
  } = measurements;

  const sizeChart = product?.sizeChart || DEFAULT_STANDARD_SIZE_CHART;
  const sizes = Object.keys(sizeChart);

  let bestSize = "M";
  let minDiff = Infinity;
  let bestConfidence = 85;
  const breakdown = {};

  // Adjustment buffer based on user's fit preference
  // Tight: -2cm ease, Regular: +3cm ease, Oversized: +8cm ease
  let easeBuffer = 3;
  if (fitPreference === "tight" || fitPreference === "slim") easeBuffer = 0;
  if (fitPreference === "oversized" || fitPreference === "loose") easeBuffer = 8;

  const targetChest = chestCircumferenceCm + easeBuffer;
  const targetWaist = waistCircumferenceCm + easeBuffer;

  for (const size of sizes) {
    const specs = sizeChart[size];
    if (!specs) continue;

    // Weight chest 55%, waist 35%, hip 10% for tops/dresses
    const isBottom = product?.category === "bottom";
    const chestWeight = isBottom ? 0.1 : 0.6;
    const waistWeight = isBottom ? 0.6 : 0.3;
    const hipWeight = isBottom ? 0.3 : 0.1;

    const chestDiff = Math.abs((specs.chest || 96) - targetChest);
    const waistDiff = Math.abs((specs.waist || 80) - targetWaist);
    const hipDiff = Math.abs((specs.hip || 98) - (hipCircumferenceCm + easeBuffer));

    const totalWeightedDiff = chestDiff * chestWeight + waistDiff * waistWeight + hipDiff * hipWeight;

    if (totalWeightedDiff < minDiff) {
      minDiff = totalWeightedDiff;
      bestSize = size;
      bestConfidence = Math.max(65, Math.min(98, Math.round(100 - minDiff * 2.5)));
    }
  }

  // Detailed area fit feedback
  const chosenSpecs = sizeChart[bestSize] || DEFAULT_STANDARD_SIZE_CHART[bestSize];
  const chestDelta = (chosenSpecs.chest || 98) - chestCircumferenceCm;
  const waistDelta = (chosenSpecs.waist || 82) - waistCircumferenceCm;

  breakdown.chest =
    chestDelta > 6 ? "Relaxed & Breathable" : chestDelta < 1 ? "Snug Fit" : "True to Size";
  breakdown.waist =
    waistDelta > 6 ? "Comfort Room" : waistDelta < 1 ? "Fitted" : "Optimal Tailored";

  let explanation = `Size ${bestSize} provides the best tailored silhouette for your ${Math.round(
    chestCircumferenceCm
  )}cm chest and ${Math.round(waistCircumferenceCm)}cm waist with a ${fitPreference} fit preference.`;

  return {
    recommendedSize: bestSize,
    confidence: bestConfidence,
    fitType: `${fitPreference.charAt(0).toUpperCase() + fitPreference.slice(1)} Fit`,
    explanation,
    breakdown,
    dimensionsCompared: {
      userChest: Math.round(chestCircumferenceCm),
      garmentChest: chosenSpecs.chest,
      userWaist: Math.round(waistCircumferenceCm),
      garmentWaist: chosenSpecs.waist,
    },
  };
}

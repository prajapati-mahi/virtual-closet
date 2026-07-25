import { LANDMARKS } from "./poseDetector";

// Generic unisex size chart based on chest/shoulder width in cm.
// These are approximate industry-average ranges — real brands vary,
// which is worth noting in your README as a known limitation.
const SIZE_CHART = [
  { size: "S", minShoulder: 38, maxShoulder: 42 },
  { size: "M", minShoulder: 42, maxShoulder: 46 },
  { size: "L", minShoulder: 46, maxShoulder: 50 },
  { size: "XL", minShoulder: 50, maxShoulder: 55 },
];

/**
 * Estimates body measurements in cm and recommends a size.
 * @param {Array} landmarks - MediaPipe pose landmarks (normalized 0-1)
 * @param {number} imgWidth - rendered image width in px
 * @param {number} imgHeight - rendered image height in px
 * @param {number} userHeightCm - user's real height, entered by them
 */
export function estimateSize(landmarks, imgWidth, imgHeight, userHeightCm) {
  const nose = landmarks[LANDMARKS.NOSE];
  const leftAnkle = landmarks[LANDMARKS.LEFT_ANKLE];
  const rightAnkle = landmarks[LANDMARKS.RIGHT_ANKLE];
  const leftShoulder = landmarks[LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[LANDMARKS.RIGHT_SHOULDER];

  const ankleY = ((leftAnkle.y + rightAnkle.y) / 2) * imgHeight;
  const headY = nose.y * imgHeight;
  const bodyHeightPx = ankleY - headY;

  if (bodyHeightPx <= 0) {
    return { error: "Could not measure full body — make sure feet are visible in the photo" };
  }

  const pxPerCm = bodyHeightPx / userHeightCm;

  const shoulderWidthPx = Math.abs(rightShoulder.x - leftShoulder.x) * imgWidth;
  const shoulderWidthCm = shoulderWidthPx / pxPerCm;

  let match = SIZE_CHART.find(
    (s) => shoulderWidthCm >= s.minShoulder && shoulderWidthCm < s.maxShoulder
  );

  if (!match) {
    match = shoulderWidthCm < SIZE_CHART[0].minShoulder
      ? SIZE_CHART[0]
      : SIZE_CHART[SIZE_CHART.length - 1];
  }

  const bracketMid = (match.minShoulder + match.maxShoulder) / 2;
  const bracketHalfWidth = (match.maxShoulder - match.minShoulder) / 2;
  const distanceFromMid = Math.abs(shoulderWidthCm - bracketMid);
  const confidence = Math.max(0.6, 1 - (distanceFromMid / bracketHalfWidth) * 0.4);

  return {
    shoulderWidthCm: Math.round(shoulderWidthCm * 10) / 10,
    recommendedSize: match.size,
    confidence: Math.round(confidence * 100),
  };
}
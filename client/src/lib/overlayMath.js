import { LANDMARKS } from "./poseDetector";

// Given detected pose landmarks and the rendered image size, compute where
// a "top" garment image should be drawn: width = shoulder-to-shoulder
// distance (with padding), positioned centered between the shoulders.
export function computeTopPlacement(landmarks, imgWidth, imgHeight) {
  const leftShoulder = landmarks[LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[LANDMARKS.RIGHT_SHOULDER];
  const leftHip = landmarks[LANDMARKS.LEFT_HIP];
  const rightHip = landmarks[LANDMARKS.RIGHT_HIP];

  const shoulderXs = [leftShoulder.x, rightShoulder.x].map((x) => x * imgWidth);
  const shoulderYs = [leftShoulder.y, rightShoulder.y].map((y) => y * imgHeight);
  const hipYs = [leftHip.y, rightHip.y].map((y) => y * imgHeight);

  const shoulderWidth = Math.abs(shoulderXs[1] - shoulderXs[0]);
  const torsoHeight = Math.abs(hipYs[0] - shoulderYs[0]);

  const width = shoulderWidth * 1.9; // padding so the garment isn't skin-tight
  const height = torsoHeight * 1.35;

  const centerX = (shoulderXs[0] + shoulderXs[1]) / 2;
  const topY = Math.min(...shoulderYs) - height * 0.15;

  return { x: centerX - width / 2, y: topY, width, height };
}
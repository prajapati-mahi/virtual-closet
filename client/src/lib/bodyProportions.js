import { LANDMARKS } from "./poseDetector";

function distance3D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function midpoint3D(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

/**
 * Computes real body proportions from MediaPipe's worldLandmarks (metric-scale
 * 3D points). These are relative lengths for THIS person specifically — used to
 * size a proportionally accurate mannequin, not to identify the person.
 */
export function computeBodyProportions(worldLandmarks) {
  const L = LANDMARKS;

  const leftShoulder = worldLandmarks[L.LEFT_SHOULDER];
  const rightShoulder = worldLandmarks[L.RIGHT_SHOULDER];
  const leftHip = worldLandmarks[L.LEFT_HIP];
  const rightHip = worldLandmarks[L.RIGHT_HIP];

  const shoulderMid = midpoint3D(leftShoulder, rightShoulder);
  const hipMid = midpoint3D(leftHip, rightHip);

  const shoulderWidth = distance3D(leftShoulder, rightShoulder);

  return {
    shoulderWidth,
    hipWidth: distance3D(leftHip, rightHip),
    torsoLength: distance3D(shoulderMid, hipMid),
    headRadius: shoulderWidth * 0.28, // heuristic: adult head width ≈ 0.5-0.6× shoulder width

    leftUpperArmLength: distance3D(leftShoulder, worldLandmarks[L.LEFT_ELBOW]),
    leftLowerArmLength: distance3D(worldLandmarks[L.LEFT_ELBOW], worldLandmarks[L.LEFT_WRIST]),
    rightUpperArmLength: distance3D(rightShoulder, worldLandmarks[L.RIGHT_ELBOW]),
    rightLowerArmLength: distance3D(worldLandmarks[L.RIGHT_ELBOW], worldLandmarks[L.RIGHT_WRIST]),

    leftUpperLegLength: distance3D(leftHip, worldLandmarks[L.LEFT_KNEE]),
    leftLowerLegLength: distance3D(worldLandmarks[L.LEFT_KNEE], worldLandmarks[L.LEFT_ANKLE]),
    rightUpperLegLength: distance3D(rightHip, worldLandmarks[L.RIGHT_KNEE]),
    rightLowerLegLength: distance3D(worldLandmarks[L.RIGHT_KNEE], worldLandmarks[L.RIGHT_ANKLE]),
  };
}
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, useTexture } from "@react-three/drei";

const SKIN_COLOR = "#D8CFC0"; // neutral mannequin tone — not attempting real skin tone matching

function GarmentPanel({ imageUrl, width, height, position }) {
  const texture = useTexture(imageUrl);
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} side={2} transparent />
    </mesh>
  );
}

function Mannequin({ proportions, garmentImageUrl, category }) {
  const {
    shoulderWidth,
    hipWidth,
    torsoLength,
    headRadius,
    leftUpperArmLength,
    leftLowerArmLength,
    rightUpperArmLength,
    rightLowerArmLength,
    leftUpperLegLength,
    leftLowerLegLength,
    rightUpperLegLength,
    rightLowerLegLength,
  } = proportions;

  // Scale everything up for a comfortable Three.js scene scale — worldLandmarks
  // are in meters (~1.7 total height), which is workable as-is, but a small
  // multiplier makes the geometry easier to reason about.
  const S = 3;
  const torsoTop = (torsoLength * S) / 2;
  const torsoBottom = -(torsoLength * S) / 2;

  return (
    <group>
      {/* Head */}
      <mesh position={[0, torsoTop + headRadius * S * 1.3, 0]}>
        <sphereGeometry args={[headRadius * S, 24, 24]} />
        <meshStandardMaterial color={SKIN_COLOR} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[shoulderWidth * S, torsoLength * S, shoulderWidth * S * 0.4]} />
        <meshStandardMaterial color={SKIN_COLOR} />
      </mesh>

      {/* Hip block */}
      <mesh position={[0, torsoBottom - (torsoLength * S * 0.08), 0]}>
        <boxGeometry args={[hipWidth * S, torsoLength * S * 0.18, shoulderWidth * S * 0.4]} />
        <meshStandardMaterial color={SKIN_COLOR} />
      </mesh>

      {/* Garment panel — front of torso for tops, front of hips/legs for bottoms */}
      {garmentImageUrl && category === "top" && (
        <Suspense fallback={null}>
          <GarmentPanel
            imageUrl={garmentImageUrl}
            width={shoulderWidth * S * 1.15}
            height={torsoLength * S * 1.1}
            position={[0, 0, shoulderWidth * S * 0.22]}
          />
        </Suspense>
      )}
      {garmentImageUrl && category === "bottom" && (
        <Suspense fallback={null}>
          <GarmentPanel
            imageUrl={garmentImageUrl}
            width={hipWidth * S * 1.2}
            height={leftUpperLegLength * S * 1.6}
            position={[0, torsoBottom - (leftUpperLegLength * S * 0.4), shoulderWidth * S * 0.22]}
          />
        </Suspense>
      )}

      {/* Arms — simple straight-down-and-slightly-out neutral pose */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (shoulderWidth * S) / 2, torsoTop * 0.85, 0]} rotation={[0, 0, side * -0.15]}>
          <mesh position={[0, -(leftUpperArmLength * S) / 2, 0]}>
            <cylinderGeometry args={[shoulderWidth * S * 0.08, shoulderWidth * S * 0.07, (side < 0 ? leftUpperArmLength : rightUpperArmLength) * S, 12]} />
            <meshStandardMaterial color={SKIN_COLOR} />
          </mesh>
          <mesh position={[0, -(leftUpperArmLength * S) - (leftLowerArmLength * S) / 2, 0]}>
            <cylinderGeometry args={[shoulderWidth * S * 0.07, shoulderWidth * S * 0.06, (side < 0 ? leftLowerArmLength : rightLowerArmLength) * S, 12]} />
            <meshStandardMaterial color={SKIN_COLOR} />
          </mesh>
        </group>
      ))}

      {/* Legs — straight down, neutral standing pose */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (hipWidth * S) / 4, torsoBottom - (torsoLength * S * 0.18), 0]}>
          <mesh position={[0, -(leftUpperLegLength * S) / 2, 0]}>
            <cylinderGeometry args={[hipWidth * S * 0.13, hipWidth * S * 0.11, (side < 0 ? leftUpperLegLength : rightUpperLegLength) * S, 12]} />
            <meshStandardMaterial color={SKIN_COLOR} />
          </mesh>
          <mesh position={[0, -(leftUpperLegLength * S) - (leftLowerLegLength * S) / 2, 0]}>
            <cylinderGeometry args={[hipWidth * S * 0.11, hipWidth * S * 0.09, (side < 0 ? leftLowerLegLength : rightLowerLegLength) * S, 12]} />
            <meshStandardMaterial color={SKIN_COLOR} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BodyMannequin3D({ proportions, garmentImageUrl, category }) {
  if (!proportions) return null;

  return (
    <div
      className="w-full rounded-lg overflow-hidden"
      style={{ height: 420, backgroundColor: "var(--color-card)", border: "1px solid var(--color-stitch)" }}
    >
      <Canvas shadows camera={{ position: [0, 0, 6], fov: 40 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 5]} intensity={1} castShadow />
        <directionalLight position={[-3, 2, -4]} intensity={0.4} />
        <Suspense fallback={null}>
          <Mannequin proportions={proportions} garmentImageUrl={garmentImageUrl} category={category} />
          <Environment preset="studio" />
        </Suspense>
        <OrbitControls enablePan={false} minDistance={3} maxDistance={10} />
      </Canvas>
    </div>
  );
}

export default BodyMannequin3D;
import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, useTexture, Float, ContactShadows } from "@react-three/drei";

function GarmentLayer({ imageUrl, width, height, position, rotation = [0, 0, 0] }) {
  const texture = useTexture(imageUrl);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} transparent side={2} roughness={0.4} metalness={0.1} />
    </mesh>
  );
}

function ParametricAvatarMesh({
  measurements,
  gender = "unisex",
  skinColor = "#D4AF37",
  pose = "A-Pose",
  garmentImageUrl,
  category,
}) {
  const groupRef = useRef();

  const height = (measurements?.heightCm || 175) / 100;
  const shoulder = (measurements?.shoulderWidthCm || 44) / 100;
  const chest = (measurements?.chestCircumferenceCm || 98) / 300;
  const waist = (measurements?.waistCircumferenceCm || 82) / 300;
  const hip = (measurements?.hipCircumferenceCm || 100) / 300;
  const inseam = (measurements?.inseamLengthCm || 78) / 100;

  // Scaling multiplier for scene
  const S = 2.4;
  const torsoHeight = 0.55 * S;
  const legHeight = inseam * S * 0.9;
  const headSize = 0.12 * S;

  // Pose Rotation Offsets
  let leftArmRot = [0, 0, -0.3];
  let rightArmRot = [0, 0, 0.3];
  let leftLegRot = [0, 0, -0.05];
  let rightLegRot = [0, 0, 0.05];

  if (pose === "T-Pose") {
    leftArmRot = [0, 0, -Math.PI / 2 + 0.1];
    rightArmRot = [0, 0, Math.PI / 2 - 0.1];
  } else if (pose === "Runway Walk") {
    leftArmRot = [-0.4, 0, -0.25];
    rightArmRot = [0.4, 0, 0.25];
    leftLegRot = [0.35, 0, 0];
    rightLegRot = [-0.35, 0, 0];
  } else if (pose === "Casual Stance") {
    leftArmRot = [0, 0, -0.2];
    rightArmRot = [0, 0, 0.45];
    leftLegRot = [0, 0, -0.08];
    rightLegRot = [0, 0.15, 0.08];
  } else if (pose === "Cross-Arm") {
    leftArmRot = [0.6, 0.4, -0.8];
    rightArmRot = [0.6, -0.4, 0.8];
  }

  return (
    <group ref={groupRef} position={[0, -0.2, 0]}>
      {/* Head */}
      <mesh position={[0, torsoHeight / 2 + headSize * 1.5, 0]}>
        <sphereGeometry args={[headSize, 32, 32]} />
        <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, torsoHeight / 2 + headSize * 0.5, 0]}>
        <cylinderGeometry args={[shoulder * 0.22 * S, shoulder * 0.25 * S, headSize * 0.8, 16]} />
        <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Chest / Upper Torso */}
      <mesh position={[0, torsoHeight * 0.25, 0]}>
        <boxGeometry args={[shoulder * S * 1.05, torsoHeight * 0.5, chest * S * 1.1]} />
        <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Waist / Lower Torso */}
      <mesh position={[0, -torsoHeight * 0.15, 0]}>
        <boxGeometry args={[waist * S * 1.1, torsoHeight * 0.4, waist * S * 0.9]} />
        <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Hip Pelvis */}
      <mesh position={[0, -torsoHeight * 0.4, 0]}>
        <boxGeometry args={[hip * S * 1.15, torsoHeight * 0.25, hip * S * 0.95]} />
        <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Garment Layer Projection */}
      {garmentImageUrl && (category === "top" || category === "outerwear") && (
        <Suspense fallback={null}>
          <GarmentLayer
            imageUrl={garmentImageUrl}
            width={shoulder * S * 1.35}
            height={torsoHeight * 1.15}
            position={[0, torsoHeight * 0.08, chest * S * 0.6]}
          />
        </Suspense>
      )}

      {garmentImageUrl && category === "bottom" && (
        <Suspense fallback={null}>
          <GarmentLayer
            imageUrl={garmentImageUrl}
            width={hip * S * 1.4}
            height={legHeight * 1.1}
            position={[0, -torsoHeight * 0.4 - legHeight * 0.4, hip * S * 0.55]}
          />
        </Suspense>
      )}

      {garmentImageUrl && category === "dress" && (
        <Suspense fallback={null}>
          <GarmentLayer
            imageUrl={garmentImageUrl}
            width={shoulder * S * 1.4}
            height={torsoHeight * 1.8}
            position={[0, -torsoHeight * 0.15, chest * S * 0.6]}
          />
        </Suspense>
      )}

      {/* Left Arm */}
      <group position={[-shoulder * S * 0.55, torsoHeight * 0.35, 0]} rotation={leftArmRot}>
        <mesh position={[0, -torsoHeight * 0.35, 0]}>
          <cylinderGeometry args={[0.06 * S, 0.05 * S, torsoHeight * 0.7, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group position={[shoulder * S * 0.55, torsoHeight * 0.35, 0]} rotation={rightArmRot}>
        <mesh position={[0, -torsoHeight * 0.35, 0]}>
          <cylinderGeometry args={[0.06 * S, 0.05 * S, torsoHeight * 0.7, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
        </mesh>
      </group>

      {/* Left Leg */}
      <group position={[-hip * S * 0.3, -torsoHeight * 0.55, 0]} rotation={leftLegRot}>
        <mesh position={[0, -legHeight * 0.5, 0]}>
          <cylinderGeometry args={[0.09 * S, 0.065 * S, legHeight, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group position={[hip * S * 0.3, -torsoHeight * 0.55, 0]} rotation={rightLegRot}>
        <mesh position={[0, -legHeight * 0.5, 0]}>
          <cylinderGeometry args={[0.09 * S, 0.065 * S, legHeight, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.5} metalness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

function BodyMannequin3D({
  measurements,
  gender = "unisex",
  skinColor = "#D8C7B5",
  lighting = "Studio White",
  pose = "A-Pose",
  garmentImageUrl,
  category,
}) {
  return (
    <div className="w-full h-[540px] rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow-2xl relative">
      <Canvas shadows camera={{ position: [0, 0, 5.5], fov: 42 }}>
        {/* Dynamic Studio Lighting Presets */}
        {lighting === "Sunset Warm" ? (
          <>
            <ambientLight intensity={0.6} color="#FFD1A4" />
            <directionalLight position={[4, 6, 4]} intensity={2.2} color="#FF9233" castShadow />
            <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#9E3D89" />
          </>
        ) : lighting === "Emerald Glow" ? (
          <>
            <ambientLight intensity={0.5} color="#D1FAE5" />
            <directionalLight position={[3, 5, 4]} intensity={2.0} color="#10B981" castShadow />
            <directionalLight position={[-3, 1, -3]} intensity={0.9} color="#065F46" />
          </>
        ) : lighting === "Cyberpunk Purple" ? (
          <>
            <ambientLight intensity={0.4} color="#E9D5FF" />
            <directionalLight position={[4, 5, 3]} intensity={2.5} color="#A855F7" castShadow />
            <directionalLight position={[-4, 2, -4]} intensity={1.8} color="#06B6D4" />
          </>
        ) : (
          <>
            <ambientLight intensity={0.8} color="#FFFFFF" />
            <directionalLight position={[3, 6, 5]} intensity={1.6} color="#FFFFFF" castShadow />
            <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#E4E4E7" />
          </>
        )}

        <Suspense fallback={null}>
          <ParametricAvatarMesh
            measurements={measurements}
            gender={gender}
            skinColor={skinColor}
            pose={pose}
            garmentImageUrl={garmentImageUrl}
            category={category}
          />
          <ContactShadows position={[0, -1.8, 0]} opacity={0.65} scale={8} blur={2.2} far={4} />
          <Environment preset="city" />
        </Suspense>

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          minDistance={2.5}
          maxDistance={9}
          maxPolarAngle={Math.PI / 2 + 0.1}
        />
      </Canvas>

      {/* Floating 3D Navigation Tip */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-neutral-900/80 backdrop-blur-md border border-neutral-800 text-[11px] text-neutral-400 font-mono pointer-events-none">
        Drag to Rotate 360° · Scroll to Zoom · Right-click to Pan
      </div>
    </div>
  );
}

export default BodyMannequin3D;
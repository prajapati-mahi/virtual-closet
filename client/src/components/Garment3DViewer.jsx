import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, useTexture } from "@react-three/drei";

function GarmentCard({ imageUrl }) {
  const texture = useTexture(imageUrl);
  return (
    <mesh castShadow receiveShadow>
      <planeGeometry args={[2.2, 2.8]} />
      <meshStandardMaterial map={texture} side={2} roughness={0.6} metalness={0.05} />
    </mesh>
  );
}

function Loader() {
  return (
    <mesh>
      <boxGeometry args={[0.3, 0.3, 0.3]} />
      <meshStandardMaterial color="#B8AE9C" />
    </mesh>
  );
}

function Garment3DViewer({ imageUrl }) {
  return (
    <div
      className="w-full h-80 rounded-lg overflow-hidden"
      style={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-stitch)" }}
    >
      <Canvas shadows camera={{ position: [0, 0, 4.5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} castShadow />
        <directionalLight position={[-3, 2, -4]} intensity={0.4} />
        <Suspense fallback={<Loader />}>
          <GarmentCard imageUrl={imageUrl} />
          <Environment preset="apartment" />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minDistance={2.5}
          maxDistance={7}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI - Math.PI / 4}
        />
      </Canvas>
    </div>
  );
}

export default Garment3DViewer;
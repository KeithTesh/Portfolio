"use client";

import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useState } from "react";

function Core() {
  return (
    <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.8}>
      <mesh>
        <icosahedronGeometry args={[1.55, 3]} />
        <meshStandardMaterial color="#463671" roughness={0.18} metalness={0.7} emissive="#7045b5" emissiveIntensity={0.7} wireframe />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#080610" roughness={0.25} metalness={0.65} />
      </mesh>
      <mesh rotation={[1.2, 0.2, 0.4]}>
        <torusGeometry args={[2.05, 0.018, 16, 160]} />
        <meshBasicMaterial color="#c5a8ff" />
      </mesh>
    </Float>
  );
}

export const EnergySphere = dynamic(async () => {
  return function Sphere() {
    const [ready, setReady] = useState(true);
    if (!ready) return null;
    return (
      <div className="h-[280px] w-full sm:h-[360px] lg:h-[520px]" onContextMenu={() => setReady(false)}>
        <Canvas camera={{ position: [0, 0, 6], fov: 38 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.8} />
          <pointLight position={[4, 4, 4]} color="#c5a8ff" intensity={20} />
          <pointLight position={[-4, -2, 2]} color="#7045b5" intensity={12} />
          <Core />
          <Sparkles count={90} scale={[5.5, 5.5, 5.5]} size={1.3} speed={0.35} color="#b995ff" />
        </Canvas>
      </div>
    );
  };
}, { ssr: false, loading: () => <div className="h-[430px] w-full animate-pulse lg:h-[520px]" /> });

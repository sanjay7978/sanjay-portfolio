"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { palette } from "@/lib/tokens";
import { ORB } from "@/lib/world";

// Stays visible through the about dive: the camera flies into it.
const RANGE = { start: 0, end: 0.2 };

/** Scene 1. M1 placeholder for the GPU particle orb (M2). */
export function HeroScene() {
  const group = useRef<Group>(null);
  const shell = useRef<Group>(null);
  useRangeVisible(group, RANGE);

  useFrame((state, delta) => {
    if (!group.current?.visible || !shell.current) return;
    shell.current.rotation.y += delta * 0.08;
    shell.current.rotation.x += delta * 0.03;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.2) * 0.015;
    shell.current.scale.setScalar(pulse);
  });

  return (
    <group ref={group} position={ORB}>
      <group ref={shell}>
        <points>
          <icosahedronGeometry args={[1.7, 16]} />
          <pointsMaterial color={palette.text} size={0.018} sizeAttenuation transparent opacity={0.8} depthWrite={false} />
        </points>
      </group>
      <mesh>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={palette.accent} />
      </mesh>
    </group>
  );
}

"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { palette } from "@/lib/tokens";
import { HOLE } from "@/lib/world";

// Visible from the dark beat onward so it grows out of the darkness.
const RANGE = { start: 0.86, end: 1 };

/** Scene 6. M1 placeholder: a black disc with a thin ring.
 *  Lensing and the accretion disk arrive in M6. */
export function ContactScene() {
  const group = useRef<Group>(null);
  const ring = useRef<Group>(null);
  useRangeVisible(group, RANGE, 0);

  useFrame((_, delta) => {
    if (group.current?.visible && ring.current) ring.current.rotation.z += delta * 0.12;
  });

  return (
    <group ref={group} position={HOLE}>
      <mesh>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshBasicMaterial color="#000000" fog={false} />
      </mesh>
      <group ref={ring} rotation={[1.25, 0.2, 0]}>
        <mesh>
          <torusGeometry args={[2.3, 0.012, 6, 160]} />
          <meshBasicMaterial color={palette.accent} fog={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.9, 0.006, 6, 160]} />
          <meshBasicMaterial color={palette.glow} transparent opacity={0.5} fog={false} />
        </mesh>
      </group>
    </group>
  );
}

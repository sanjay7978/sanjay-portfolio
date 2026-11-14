"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type Group, type Mesh } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { synapseMix } from "@/components/particles/ParticleField";
import { scrollState } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { ORB } from "@/lib/world";

// Stays through the about dive: the camera flies into the orb.
const RANGE = { start: 0, end: 0.2 };

/**
 * Scene 1. The orb itself is the particle field (components/particles);
 * this adds its core, the one place the accent lives in the hero.
 */
export function HeroScene() {
  const group = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  useRangeVisible(group, RANGE);
  const core3 = useMemo(() => new Color(palette.accent).multiplyScalar(2.4), []);

  useFrame((state) => {
    if (!group.current?.visible || !core.current) return;
    // Two beats layered, so the pulse reads as thought rather than a metronome.
    const t = state.clock.elapsedTime;
    // The core goes out as the orb unravels, before the camera reaches it.
    const alive = 1 - synapseMix(scrollState.progress);
    core.current.visible = alive > 0.01;
    core.current.scale.setScalar(alive * (1 + 0.18 * Math.sin(t * 1.2) + 0.08 * Math.sin(t * 3.1)));
  });

  return (
    <group ref={group} position={ORB}>
      <mesh ref={core}>
        <sphereGeometry args={[0.06, 16, 16]} />
        {/* Brighter than 1.0, so the core is one of the few things that bloom. */}
        <meshBasicMaterial color={core3} toneMapped={false} />
      </mesh>
    </group>
  );
}

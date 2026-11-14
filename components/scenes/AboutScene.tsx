"use client";

import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, type Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { rangeOf } from "@/lib/ranges";
import { palette } from "@/lib/tokens";
import { ORB } from "@/lib/world";

const SEGMENTS = 90;

/** Scene 2. M1 placeholder for the synapse filaments inside the orb (M3). */
export function AboutScene() {
  const group = useRef<Group>(null);
  useRangeVisible(group, rangeOf("about"));

  const geometry = useMemo(() => {
    const positions = new Float32Array(SEGMENTS * 6);
    let seed = 11;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    };
    for (let i = 0; i < SEGMENTS; i++) {
      const x = rand() * 2.4;
      const y = rand() * 2.4;
      const z = rand() * 2.6 - 0.6;
      positions.set([x, y, z, x + rand() * 0.9, y + rand() * 0.9, z + rand() * 0.9], i * 6);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    return g;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group ref={group} position={ORB}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color={palette.text} transparent opacity={0.22} />
      </lineSegments>
    </group>
  );
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, type Points } from "three";
import { useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { HOLE } from "@/lib/world";

const COUNT = { high: 2400, mid: 1800, low: 900 };

/** Sparse dust along the whole corridor, so travel reads as travel. */
export function Dust() {
  const tier = useApp((s) => s.tier);
  const ref = useRef<Points>(null);

  const geometry = useMemo(() => {
    const count = COUNT[tier];
    const positions = new Float32Array(count * 3);
    const depth = Math.abs(HOLE[2]) + 30;
    // Deterministic pseudo-random so the field is the same on every visit.
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 30;
      positions[i * 3 + 1] = (rand() - 0.5) * 18;
      positions[i * 3 + 2] = 8 - rand() * depth;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    return g;
  }, [tier]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    if (ref.current) ref.current.visible = useApp.getState().loader.done;
  });

  return (
    <points ref={ref} geometry={geometry} visible={false}>
      <pointsMaterial color={palette.text} size={0.022} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  );
}

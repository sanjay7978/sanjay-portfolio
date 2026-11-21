"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  type Group,
  type PointsMaterial,
} from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { fieldFade, synapseMix } from "@/components/particles/ParticleField";
import { makeSynapseNodes } from "@/components/particles/targets";
import { rangeOf } from "@/lib/ranges";
import { scrollState } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { ORB } from "@/lib/world";

/**
 * Scene 2. The filaments are the particle field (it unravels from the orb
 * as the camera dives); this adds the junctions where filaments meet.
 */
export function AboutScene() {
  const group = useRef<Group>(null);
  const material = useRef<PointsMaterial>(null);
  useRangeVisible(group, rangeOf("about"), 0);

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(makeSynapseNodes(), 3));
    return g;
  }, []);

  // A soft round dot, so junctions are not drawn as squares.
  const dot = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.45, "rgba(255,255,255,0.85)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);
    }
    return new CanvasTexture(canvas);
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      dot.dispose();
    },
    [geometry, dot],
  );

  useFrame(() => {
    if (!group.current?.visible || !material.current) return;
    // Junctions arrive with the filaments and leave with them.
    const p = scrollState.progress;
    material.current.opacity = 0.9 * synapseMix(p) * fieldFade(p);
  });

  return (
    <group ref={group} position={ORB}>
      <points geometry={geometry}>
        <pointsMaterial
          ref={material}
          color={palette.glow}
          map={dot}
          size={0.09}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}

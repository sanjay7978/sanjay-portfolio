"use client";

import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, type Mesh, type MeshBasicMaterial } from "three";
import { expoOut, shatter } from "@/lib/motion";
import { useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { heroLayout } from "@/lib/world";

/**
 * Scene 0. The noise and the name are the particle field; this adds the
 * shockwave ring that leaves the name when it shatters.
 */
export function LoaderScene() {
  const done = useApp((s) => s.loader.done);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const size = useThree((s) => s.size);
  const [layout] = useState(() => heroLayout(size.width / size.height));
  const [gone, setGone] = useState(false);
  const ring = useRef<Mesh>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    const mesh = ring.current;
    if (!done || gone || !mesh) return;
    elapsed.current += delta;
    const t = Math.min(1, elapsed.current / shatter.ring);
    mesh.visible = true;
    mesh.scale.setScalar(0.2 + expoOut(t) * layout.viewWidth * 0.9);
    (mesh.material as MeshBasicMaterial).opacity = 0.5 * (1 - t) * (1 - t);
    if (t >= 1) setGone(true);
  });

  if (gone || reducedMotion) return null;
  return (
    <mesh ref={ring} position={[layout.nameX, layout.centreY, 0]} visible={false} renderOrder={11}>
      <ringGeometry args={[0.996, 1, 160]} />
      <meshBasicMaterial
        color={palette.glow}
        transparent
        opacity={0}
        blending={AdditiveBlending}
        depthTest={false}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}

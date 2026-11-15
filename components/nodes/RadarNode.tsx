"use client";

import { useMemo } from "react";
import { DoubleSide } from "three";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import { makeSteel } from "@/materials/solid";
import fragmentShader from "@/shaders/nodes/radar.frag.glsl";
import vertexShader from "@/shaders/nodes/surface.vert.glsl";

/** NIDS: scanning radar pulses and intruder blips. */
export function RadarNode() {
  const uniforms = useMemo(() => nodeUniforms(), []);
  const steel = useDisposable(() => {
    // Dark anodised plate rather than bright metal: the sweep has to read against it.
    // Rough, so the key light spreads into a soft sheen instead of a glare.
    const material = makeSteel(0.85);
    // Linear values: 0.012 displays as a deep charcoal once lit.
    material.color.setScalar(0.012);
    material.metalness = 0.6;
    material.envMapIntensity = 0.5;
    return material;
  });
  return (
    <group rotation={[-0.8, 0, 0.2]}>
      {/* A machined dish; the sweep is drawn just above its face. */}
      <mesh material={steel} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.06]}>
        <cylinderGeometry args={[1.32, 1.26, 0.07, 72]} />
      </mesh>
      <mesh material={steel} position={[0, 0, -0.02]}>
        <torusGeometry args={[1.32, 0.028, 12, 96]} />
      </mesh>
      <mesh>
      <planeGeometry args={[2.7, 2.7]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={DoubleSide}
        {...additive}
      />
      </mesh>
    </group>
  );
}

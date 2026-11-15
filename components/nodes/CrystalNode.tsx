"use client";

import { useMemo } from "react";
import { useDisposable } from "@/lib/dispose";
import { nodeUniforms } from "@/materials/nodeMaterial";
import { makeGlass } from "@/materials/solid";
import noiseLib from "@/shaders/lib/noise.glsl";
import fragmentShader from "@/shaders/nodes/crystal.frag.glsl";
import vertexShader from "@/shaders/nodes/surface.vert.glsl";

const fragment = `${noiseLib}\n${fragmentShader}`;

/** Credit Risk Engine: a crystalline structure whose fractures show risk. */
export function CrystalNode() {
  const uniforms = useMemo(() => nodeUniforms(), []);
  const glass = useDisposable(() => makeGlass());
  return (
    <group scale={[0.9, 1.25, 0.9]}>
      {/* The fractured core, seen through a cut-glass shell. */}
      <mesh scale={0.62}>
        <icosahedronGeometry args={[1, 1]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragment} uniforms={uniforms} />
      </mesh>
      <mesh material={glass} renderOrder={2}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
    </group>
  );
}

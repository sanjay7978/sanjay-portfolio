"use client";

import { useMemo } from "react";
import { nodeUniforms } from "@/materials/nodeMaterial";
import noiseLib from "@/shaders/lib/noise.glsl";
import fragmentShader from "@/shaders/nodes/crystal.frag.glsl";
import vertexShader from "@/shaders/nodes/surface.vert.glsl";

const fragment = `${noiseLib}\n${fragmentShader}`;

/** Credit Risk Engine: a crystalline structure whose fractures show risk. */
export function CrystalNode() {
  const uniforms = useMemo(() => nodeUniforms(), []);
  return (
    <mesh scale={[0.9, 1.25, 0.9]}>
      <icosahedronGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

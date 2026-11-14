"use client";

import { useMemo } from "react";
import { DoubleSide } from "three";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/nodes/radar.frag.glsl";
import vertexShader from "@/shaders/nodes/surface.vert.glsl";

/** NIDS: scanning radar pulses and intruder blips. */
export function RadarNode() {
  const uniforms = useMemo(() => nodeUniforms(), []);
  return (
    <mesh rotation={[-0.8, 0, 0.2]}>
      <planeGeometry args={[2.7, 2.7]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={DoubleSide}
        {...additive}
      />
    </mesh>
  );
}

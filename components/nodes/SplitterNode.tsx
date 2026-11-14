"use client";

import { useMemo } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms, seedAttributes } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import vertexShader from "@/shaders/nodes/splitter.vert.glsl";

const PARTICLES = 1400;

/** Power Splitter: one energy stream splitting into appliance streams. */
export function SplitterNode() {
  const geometry = useDisposable(() => {
    const { positions, seeds } = seedAttributes(PARTICLES);
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new BufferAttribute(seeds, 1));
    return g;
  });
  const uniforms = useMemo(() => nodeUniforms({ uSize: { value: 15 }, uPoint: { value: 1 } }), []);
  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} {...additive} />
    </points>
  );
}

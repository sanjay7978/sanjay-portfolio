"use client";

import { useMemo } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms, seedAttributes } from "@/materials/nodeMaterial";
import { makeGlass } from "@/materials/solid";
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
  const glass = useDisposable(() => makeGlass(2.4));
  return (
    <>
      {/* The stream divides inside a glass prism. */}
      <mesh material={glass} position={[-0.1, 0, 0]} rotation={[Math.PI / 2, 0.52, 0]} renderOrder={2}>
        <cylinderGeometry args={[0.62, 0.62, 1.1, 3]} />
      </mesh>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} {...additive} />
      </points>
    </>
  );
}

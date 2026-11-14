"use client";

import { useMemo } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import vertexShader from "@/shaders/nodes/pulse.vert.glsl";

const ROWS = 3;
const STEPS = 420;
const HALF = 1.7;

/** DevPulse: a heartbeat / commit-pulse waveform. */
export function PulseNode() {
  const geometry = useDisposable(() => {
    const position: number[] = [];
    const row: number[] = [];
    for (let r = 0; r < ROWS; r++) {
      const z = (1 - r) * 0.42;
      for (let i = 0; i < STEPS; i++) {
        const x0 = -HALF + (i / STEPS) * HALF * 2;
        const x1 = -HALF + ((i + 1) / STEPS) * HALF * 2;
        position.push(x0, 0, z, x1, 0, z);
        row.push(r, r);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    g.setAttribute("aRow", new BufferAttribute(new Float32Array(row), 1));
    return g;
  });
  const uniforms = useMemo(() => nodeUniforms({ uPoint: { value: 0 } }), []);
  return (
    <lineSegments geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} {...additive} />
    </lineSegments>
  );
}

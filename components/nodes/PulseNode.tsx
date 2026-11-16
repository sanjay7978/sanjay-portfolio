"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, type LineSegments, type ShaderMaterial } from "three";
import { useDisposable } from "@/lib/dispose";
import { pulseState } from "@/lib/store";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import { makeSteel } from "@/materials/solid";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import vertexShader from "@/shaders/nodes/pulse.vert.glsl";

const ROWS = 3;
const STEPS = 420;
const HALF = 1.7;
const DAYS = 30;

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
  const uniforms = useMemo(
    () =>
      nodeUniforms({
        uPoint: { value: 0 },
        uDays: { value: new Float32Array(DAYS) },
        uHasDays: { value: 0 },
        uLastDay: { value: -1 },
      }),
    [],
  );
  const trace = useRef<LineSegments>(null);

  // The front trace is real: public GitHub events per day, when the build could fetch them.
  useFrame(() => {
    const line = trace.current;
    const days = pulseState.days;
    if (!line || !days || line.userData.fed) return;
    line.userData.fed = true;
    const u = (line.material as ShaderMaterial).uniforms;
    const peak = Math.max(1, ...days);
    const values = u.uDays.value as Float32Array;
    let last = -1;
    for (let i = 0; i < DAYS; i++) {
      values[i] = (days[i] ?? 0) / peak;
      if (values[i] > 0) last = i;
    }
    u.uLastDay.value = last;
    u.uHasDays.value = 1;
  });
  const steel = useDisposable(() => {
    // Near-black: from inside the project the bed is close to the lens.
    const material = makeSteel(0.6);
    material.color.setScalar(0.014);
    material.metalness = 0.6;
    material.envMapIntensity = 0.5;
    return material;
  });
  return (
    <>
      {/* The instrument's bed: the traces run above a polished bar. */}
      <mesh material={steel} position={[0, -0.62, 0]}>
        <boxGeometry args={[HALF * 2, 0.05, 1.15]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} material={steel} position={[side * HALF, -0.3, 0]}>
          <boxGeometry args={[0.035, 0.68, 1.15]} />
        </mesh>
      ))}
      <lineSegments ref={trace} geometry={geometry} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} {...additive} />
      </lineSegments>
    </>
  );
}

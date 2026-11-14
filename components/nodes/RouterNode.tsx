"use client";

import { useMemo, useState } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";
import vertexShader from "@/shaders/nodes/router.vert.glsl";

const LEAVES = 9;
const STEPS = 20;
type P = [number, number, number];

const ease = (s: number) => s * s * (3 - 2 * s);

/** Root -> one of three hubs -> one of that hub's three destinations. */
function pathPoint(leaf: number, u: number): P {
  const hub = Math.floor(leaf / 3) - 1;
  const end = (leaf % 3) - 1;
  const root: P = [-1.4, 0, 0];
  const mid: P = [-0.35, hub * 0.62, hub * 0.25];
  const tip: P = [1.3, hub * 0.62 + end * 0.3, hub * 0.25 + end * 0.35];
  const [from, to, s] = u < 0.5 ? [root, mid, u * 2] : [mid, tip, (u - 0.5) * 2];
  return [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * ease(s), from[2] + (to[2] - from[2]) * ease(s)];
}

function build() {
  const line: number[] = [];
  const lineLeaf: number[] = [];
  const lineT: number[] = [];
  const dot: number[] = [-1.4, 0, 0];
  const dotLeaf: number[] = [-1];
  const dotT: number[] = [0];
  for (let leaf = 0; leaf < LEAVES; leaf++) {
    for (let i = 0; i < STEPS; i++) {
      const u0 = i / STEPS;
      const u1 = (i + 1) / STEPS;
      line.push(...pathPoint(leaf, u0), ...pathPoint(leaf, u1));
      lineLeaf.push(leaf, leaf);
      lineT.push(u0, u1);
      // Beads along the path, so the travelling pulse has something to light.
      if (i > 0) {
        dot.push(...pathPoint(leaf, u0));
        dotLeaf.push(leaf);
        dotT.push(u0);
      }
    }
    dot.push(...pathPoint(leaf, 1));
    dotLeaf.push(leaf);
    dotT.push(1);
  }
  const make = (position: number[], leaf: number[], t: number[]) => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    g.setAttribute("aLeaf", new BufferAttribute(new Float32Array(leaf), 1));
    g.setAttribute("aT", new BufferAttribute(new Float32Array(t), 1));
    return g;
  };
  return { lines: make(line, lineLeaf, lineT), dots: make(dot, dotLeaf, dotT) };
}

/** Smart Router: branching light paths that choose a route. */
export function RouterNode() {
  const [built] = useState(build);
  const lines = useDisposable(() => built.lines);
  const dots = useDisposable(() => built.dots);
  const lineUniforms = useMemo(
    () => nodeUniforms({ uLeaves: { value: LEAVES }, uSize: { value: 0 }, uPoint: { value: 0 } }),
    [],
  );
  const dotUniforms = useMemo(
    () => nodeUniforms({ uLeaves: { value: LEAVES }, uSize: { value: 22 }, uPoint: { value: 1 } }),
    [],
  );
  return (
    <group scale={1.15}>
      <lineSegments geometry={lines}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={lineUniforms} {...additive} />
      </lineSegments>
      <points geometry={dots}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={dotUniforms} {...additive} />
      </points>
    </group>
  );
}

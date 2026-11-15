"use client";

import { useMemo, useState } from "react";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useDisposable } from "@/lib/dispose";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import { makeSteel } from "@/materials/solid";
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

/** The frame the light runs along: thin steel rods with a joint at every fork and end. */
function buildFrame() {
  const rods: BufferGeometry[] = [];
  const joints: P[] = [pathPoint(0, 0)];
  const rod = (leaf: number, from: number, to: number) => {
    const points = Array.from({ length: 9 }, (_, i) => new Vector3(...pathPoint(leaf, from + ((to - from) * i) / 8)));
    rods.push(new TubeGeometry(new CatmullRomCurve3(points), 16, 0.013, 6));
  };
  for (let hub = 0; hub < 3; hub++) {
    rod(hub * 3, 0, 0.5);
    joints.push(pathPoint(hub * 3, 0.5));
  }
  for (let leaf = 0; leaf < LEAVES; leaf++) {
    rod(leaf, 0.5, 1);
    joints.push(pathPoint(leaf, 1));
  }
  const merged = mergeGeometries(rods);
  for (const g of rods) g.dispose();
  return { rods: merged, joints };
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
  const [frame] = useState(buildFrame);
  const rods = useDisposable(() => frame.rods);
  const steel = useDisposable(() => makeSteel(0.3));
  return (
    <group scale={0.95} position={[-0.25, 0, 0]}>
      <mesh geometry={rods} material={steel} />
      {frame.joints.map((at, i) => (
        <mesh key={i} position={at} material={steel}>
          <icosahedronGeometry args={[i === 0 ? 0.085 : i < 4 ? 0.06 : 0.042, 2]} />
        </mesh>
      ))}
      <lineSegments geometry={lines}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={lineUniforms} {...additive} />
      </lineSegments>
      <points geometry={dots}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={dotUniforms} {...additive} />
      </points>
    </group>
  );
}

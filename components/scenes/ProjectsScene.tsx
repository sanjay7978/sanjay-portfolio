"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { projects } from "@/data/content";
import { projectRange, rangeOf } from "@/lib/ranges";
import { scrollState } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { nodePosition } from "@/lib/world";

// M1 placeholders: one distinct wireframe per project. Each becomes its own
// shader node in components/nodes/ in M4.
const SHAPES: ReactNode[] = [
  <octahedronGeometry key="g" args={[1, 0]} />,
  <icosahedronGeometry key="g" args={[1, 0]} />,
  <capsuleGeometry key="g" args={[0.45, 1.3, 2, 8]} />,
  <torusGeometry key="g" args={[0.9, 0.02, 4, 48]} />,
  <torusKnotGeometry key="g" args={[0.7, 0.03, 80, 4]} />,
  <coneGeometry key="g" args={[0.9, 1.5, 5, 1, true]} />,
  <boxGeometry key="g" args={[1.3, 0.9, 0.2]} />,
];

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function Node({ index }: { index: number }) {
  const ref = useRef<Group>(null);
  const core = useRef<Group>(null);
  const shell = useRef<Group>(null);
  const range = projectRange(index, projects.length);

  useFrame((_, delta) => {
    if (!ref.current || !shell.current) return;
    // Only the node being approached or left exists; the rest stay dark so
    // each frame holds one subject. It grows in rather than popping in.
    const p = scrollState.progress;
    const width = range.end - range.start;
    const arrive = smooth(range.start - 0.1 * width, range.start + 0.25 * width, p);
    const leave = 1 - smooth(range.end + 0.1 * width, range.end + 0.45 * width, p);
    const presence = arrive * leave;
    shell.current.visible = presence > 0.001;
    if (!shell.current.visible) return;
    shell.current.scale.setScalar(presence);
    ref.current.rotation.y += delta * 0.25;
    ref.current.rotation.x += delta * 0.1;
    // The accent marks state: only the node being visited has a lit core.
    if (core.current) core.current.visible = p >= range.start && p < range.end;
  });

  return (
    <group ref={shell} position={nodePosition(index)} visible={false}>
      <group ref={ref}>
        <mesh>
          {SHAPES[index % SHAPES.length]}
          <meshBasicMaterial color={palette.text} wireframe transparent opacity={0.45} />
        </mesh>
      </group>
      <group ref={core} visible={false}>
        <mesh>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color={palette.accent} />
        </mesh>
      </group>
    </group>
  );
}

/** Scene 3. Seven nodes along the rail. */
export function ProjectsScene() {
  const group = useRef<Group>(null);
  useRangeVisible(group, rangeOf("projects"), 0.03);
  return (
    <group ref={group}>
      {projects.map((project, index) => (
        <Node key={project.slug} index={index} />
      ))}
    </group>
  );
}

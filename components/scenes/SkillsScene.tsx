"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, type Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { skills } from "@/data/content";
import { rangeOf } from "@/lib/ranges";
import { palette } from "@/lib/tokens";
import { SKILLS_CENTER } from "@/lib/world";

/** Scene 4. M1 placeholder: one point per skill, linked within its cluster.
 *  The physics graph replaces this in M5. */
export function SkillsScene() {
  const group = useRef<Group>(null);
  const spin = useRef<Group>(null);
  useRangeVisible(group, rangeOf("skills"), 0.012);

  const { points, lines } = useMemo(() => {
    const nodes: number[] = [];
    const links: number[] = [];
    skills.forEach((cluster, c) => {
      const angle = (c / skills.length) * Math.PI * 2;
      const centre = [Math.cos(angle) * 2.2, Math.sin(angle * 1.3) * 1.1, Math.sin(angle) * 2.2];
      const named = cluster.items.filter((item) => !item.includes("[ADD"));
      named.forEach((_, i) => {
        const a = (i / named.length) * Math.PI * 2 + c;
        const p = [centre[0] + Math.cos(a) * 0.8, centre[1] + Math.sin(a) * 0.8, centre[2] + Math.sin(a * 2) * 0.5];
        nodes.push(...p);
        links.push(...centre, ...p);
      });
    });
    const pointGeometry = new BufferGeometry();
    pointGeometry.setAttribute("position", new BufferAttribute(new Float32Array(nodes), 3));
    const lineGeometry = new BufferGeometry();
    lineGeometry.setAttribute("position", new BufferAttribute(new Float32Array(links), 3));
    return { points: pointGeometry, lines: lineGeometry };
  }, []);

  useEffect(
    () => () => {
      points.dispose();
      lines.dispose();
    },
    [points, lines],
  );

  useFrame((_, delta) => {
    if (group.current?.visible && spin.current) spin.current.rotation.y += delta * 0.06;
  });

  return (
    <group ref={group} position={SKILLS_CENTER}>
      <group ref={spin}>
        <points geometry={points}>
          <pointsMaterial color={palette.text} size={0.09} sizeAttenuation />
        </points>
        <lineSegments geometry={lines}>
          <lineBasicMaterial color={palette.text} transparent opacity={0.2} />
        </lineSegments>
      </group>
    </group>
  );
}

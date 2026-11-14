"use client";

import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, type Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { journey } from "@/data/content";
import { rangeOf } from "@/lib/ranges";
import { palette } from "@/lib/tokens";
import { BEAM_FROM, BEAM_TO } from "@/lib/world";

const lerp3 = (t: number) => BEAM_FROM.map((from, i) => from + (BEAM_TO[i] - from) * t) as [number, number, number];

/** Scene 5. M1 placeholder: a line with one marker per milestone.
 *  The travelling beam and ignition arrive in M5. */
export function JourneyScene() {
  const group = useRef<Group>(null);
  useRangeVisible(group, rangeOf("journey"));

  const beam = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array([...BEAM_FROM, ...BEAM_TO]), 3));
    return g;
  }, []);

  useEffect(() => () => beam.dispose(), [beam]);

  return (
    <group ref={group}>
      <lineSegments geometry={beam}>
        <lineBasicMaterial color={palette.glow} transparent opacity={0.7} />
      </lineSegments>
      {journey.map((_, i) => (
        <mesh key={i} position={lerp3((i + 0.5) / journey.length)}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshBasicMaterial color={palette.text} wireframe />
        </mesh>
      ))}
    </group>
  );
}

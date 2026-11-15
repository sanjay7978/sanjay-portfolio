"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  LineCurve3,
  Quaternion,
  TubeGeometry,
  Vector3,
  type Group,
  type IUniform,
  type Object3D,
} from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { journey } from "@/data/content";
import { useDisposable } from "@/lib/dispose";
import { localProgress, rangeOf } from "@/lib/ranges";
import { journeyState, scrollState } from "@/lib/store";
import { additive, nodeUniforms } from "@/materials/nodeMaterial";
import { makeSteel } from "@/materials/solid";
import { BEAM_FROM, BEAM_TO } from "@/lib/world";
import vertexShader from "@/shaders/beam.vert.glsl";
import fragmentShader from "@/shaders/nodes/glow.frag.glsl";

const SEGMENTS = 160;
/** Where each milestone sits along the beam, 0..1. */
export const milestoneAt = (index: number) => (index + 0.5) / journey.length;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

type WithUniforms = Object3D & { material?: { uniforms?: Record<string, IUniform> } };

function geometryOf(t: number[], kind: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(t.length * 3), 3));
  g.setAttribute("aT", new BufferAttribute(new Float32Array(t), 1));
  g.setAttribute("aKind", new BufferAttribute(new Float32Array(kind), 1));
  return g;
}

/**
 * Scene 5. A beam of light travels through space as you scroll; each
 * milestone ignites as the head of the beam passes it.
 */
export function JourneyScene() {
  const group = useRef<Group>(null);
  const range = rangeOf("journey");
  useRangeVisible(group, range, 0.02);

  const line = useDisposable(() => {
    const t: number[] = [];
    for (let i = 0; i < SEGMENTS; i++) t.push(i / SEGMENTS, (i + 1) / SEGMENTS);
    return geometryOf(t, t.map(() => 0));
  });
  const dots = useDisposable(() => {
    // Beads along the beam, one point per milestone, and the head.
    const beads = Array.from({ length: SEGMENTS / 2 }, (_, i) => (i + 0.5) / (SEGMENTS / 2));
    const stones = journey.map((_, i) => milestoneAt(i));
    return geometryOf([...beads, ...stones, 0], [...beads.map(() => 0), ...stones.map(() => 1), 2]);
  });

  const shared = useMemo(
    () => ({
      uHead: { value: 0 },
      uLatest: { value: -1 },
      uFade: { value: 0 },
      uFrom: { value: new Vector3(...BEAM_FROM) },
      uTo: { value: new Vector3(...BEAM_TO) },
    }),
    [],
  );
  const lineUniforms = useMemo(() => nodeUniforms({ ...shared, uSize: { value: 0 }, uPoint: { value: 0 } }), [shared]);
  const dotUniforms = useMemo(() => nodeUniforms({ ...shared, uSize: { value: 90 }, uPoint: { value: 1 } }), [shared]);

  // The beam's body: a steel rail the light runs along, with a ring at
  // every milestone. It gives the scene something solid to catch the light.
  const rail = useDisposable(
    () => new TubeGeometry(new LineCurve3(new Vector3(...BEAM_FROM), new Vector3(...BEAM_TO)), 4, 0.03, 10),
  );
  const steel = useDisposable(() => makeSteel(0.3));
  const rings = useMemo(() => {
    const from = new Vector3(...BEAM_FROM);
    const along = new Vector3(...BEAM_TO).sub(from);
    const facing = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), along.clone().normalize());
    return journey.map((_, i) => ({ at: from.clone().addScaledVector(along, milestoneAt(i)), facing }));
  }, []);

  useFrame((state) => {
    if (!group.current?.visible) return;
    const local = localProgress(range, scrollState.progress);
    const head = smooth(0.06, 0.9, local);
    journeyState.head = head;
    let latest = -1;
    for (let i = 0; i < journey.length; i++) if (head >= milestoneAt(i)) latest = milestoneAt(i);
    const fade = Math.min(1, local / 0.08) * Math.min(1, (1 - local) / 0.06);
    const px = state.gl.getPixelRatio();
    group.current.traverse((object: WithUniforms) => {
      const uniforms = object.material?.uniforms;
      if (!uniforms?.uHead) return;
      uniforms.uHead.value = head;
      uniforms.uLatest.value = latest;
      uniforms.uFade.value = fade;
      uniforms.uPx.value = px;
    });
  });

  return (
    <group ref={group}>
      <mesh geometry={rail} material={steel} />
      {rings.map((ring, i) => (
        <mesh key={i} position={ring.at} quaternion={ring.facing} material={steel}>
          <torusGeometry args={[0.26, 0.022, 10, 64]} />
        </mesh>
      ))}
      <lineSegments geometry={line} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={lineUniforms} {...additive} />
      </lineSegments>
      <points geometry={dots} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={dotUniforms} {...additive} />
      </points>
    </group>
  );
}

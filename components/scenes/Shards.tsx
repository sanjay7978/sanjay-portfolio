"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { type InstancedMesh, Matrix4, type MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { fieldFade, synapseMix } from "@/components/particles/ParticleField";
import { makeEmberMaterial, type EmberSet } from "@/components/rocks/emberMaterial";
import { useRock } from "@/components/rocks/useRock";
import { useDisposable } from "@/lib/dispose";
import { scrollState, useApp } from "@/lib/store";
import { CORE_RADIUS } from "@/lib/world";

const COUNT = 42;

interface Shard {
  /** Unit direction away from the core. */
  heading: Vector3;
  reach: number;
  scale: number;
  spin: number;
  turn: number;
  /** 0..1: how late this piece breaks off. */
  delay: number;
}

const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const position = new Vector3();
const facing = new Quaternion();
const turnQ = new Quaternion();
const scaleVector = new Vector3();
const toCamera = new Vector3();

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Deterministic. Pieces leave sideways, so the camera's path through the middle stays clear. */
function pieces(): Shard[] {
  let state = 211;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: COUNT }, () => {
    const around = rand() * Math.PI * 2;
    const along = (rand() - 0.5) * 1.1; // never close to the camera's axis (z)
    const flat = Math.sqrt(1 - along * along * 0.6);
    return {
      heading: new Vector3(Math.cos(around) * flat, Math.sin(around) * flat * 0.8, along * 0.75).normalize(),
      reach: 1.6 + rand() * 3.4,
      scale: 0.05 + Math.pow(rand(), 2) * 0.2,
      spin: (rand() - 0.5) * 1.4,
      turn: rand() * 6.28,
      delay: rand() * 0.35,
    };
  });
}

/**
 * The orb's core does not just fade as the camera dives in: it breaks up.
 * These are its pieces, scanned rock with cooling veins, thrown outward.
 */
export function Shards() {
  const rock = useRock("rock-c");
  const ref = useRef<InstancedMesh>(null);
  const list = useDisposable(() => ({
    items: pieces(),
    dispose: () => undefined,
  }));
  const material = useMemo(() => (rock ? makeEmberMaterial(rock) : null), [rock]);
  useEffect(() => () => material?.dispose(), [material]);

  useFrame((frame, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const app = useApp.getState();
    const p = scrollState.progress;
    const dive = app.loader.done ? synapseMix(p) : 0;
    const leaving = fieldFade(p);
    mesh.visible = dive > 0.01 && leaving > 0.01;
    if (!mesh.visible) return;
    const dt = app.reducedMotion ? 0 : Math.min(delta, 1 / 30);
    // Veins cool as the pieces travel.
    ((mesh.material as MeshStandardMaterial).userData.set as EmberSet)(frame.clock.elapsedTime, 1 - 0.75 * dive, 0);
    // The scans are open underneath, so every piece keeps its top to the camera.
    mesh.getWorldPosition(toCamera).sub(frame.camera.position).negate().normalize();
    facing.setFromUnitVectors(UP, toCamera);
    const items = mesh.userData.items as Shard[];
    for (let i = 0; i < items.length; i++) {
      const s = items[i];
      s.turn += s.spin * dt;
      // Breaks off as the core burns away, then keeps drifting outward.
      const free = smooth(s.delay * 0.4, s.delay * 0.4 + 0.3, dive);
      const travel = smooth(s.delay * 0.4, 1, dive);
      position.copy(s.heading).multiplyScalar(CORE_RADIUS * 0.6 + s.reach * travel);
      turnQ.setFromAxisAngle(UP, s.turn).premultiply(facing);
      matrix.compose(position, turnQ, scaleVector.setScalar(s.scale * free * leaving));
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!rock || !material) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[rock.low ?? rock.geometry, material, COUNT]}
      userData={{ items: list.items }}
      frustumCulled={false}
      visible={false}
    />
  );
}

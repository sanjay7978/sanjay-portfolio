"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import type { RockName } from "@/components/rocks/loadRock";
import { useRock } from "@/components/rocks/useRock";
import { portalState } from "@/lib/portal";
import { rangeOf } from "@/lib/ranges";
import { scrollState, useApp, type Tier } from "@/lib/store";

/** Rocks per variant. Three variants, so three draw calls in all. */
const COUNT: Record<Tier, number> = { high: 52, mid: 34, low: 14 };
/**
 * The field runs the whole corridor, from the end of the dive to the black
 * hole, so there is always something passing: the beat and the approach
 * are no longer empty.
 */
const Z_FROM = -12;
const Z_TO = -125;
const VISIBLE_FROM = rangeOf("about").end - 0.025;
const VISIBLE_TO = rangeOf("contact").start + 0.04;

interface Body {
  position: Vector3;
  scale: number;
  /** Orientation that turns the rock's open underside away from the camera. */
  facing: Quaternion;
  /** Turn about the rock's own axis: starting angle and speed. */
  angle: number;
  spin: number;
}

const UP = new Vector3(0, 1, 0);

/** Deterministic, so the field is the same on every visit. */
function layout(count: number, seed: number): Body[] {
  let state = seed;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, () => {
    const z = Z_FROM + (Z_TO - Z_FROM) * rand();
    // Mostly small, a few large.
    const scale = 0.35 + Math.pow(rand(), 2.4) * 2.4;
    // Kept off the camera's path: wider where the graph and the beam are,
    // and wider for big rocks so none crowds a project.
    const clear = (z < -84 ? 6.6 : z < -68 ? 8 : 6) + scale * 1.6;
    const radius = clear + Math.pow(rand(), 1.6) * 9;
    const around = rand() * Math.PI * 2;
    const position = new Vector3(Math.cos(around) * radius, Math.sin(around) * radius * 0.7, z);
    // The scans are open underneath. Each rock's top points back at the
    // corridor and up the camera's approach, so the camera never gets behind it.
    const top = new Vector3(-position.x, -position.y, radius * (0.5 + rand() * 0.5)).normalize();
    return {
      position,
      scale,
      facing: new Quaternion().setFromUnitVectors(UP, top),
      angle: rand() * Math.PI * 2,
      // Big rocks turn slowly.
      spin: ((rand() - 0.5) * 0.2) / (0.4 + scale),
    };
  });
}

const matrix = new Matrix4();
const quaternion = new Quaternion();
const scaleVector = new Vector3();

function Swarm({ name, seed }: { name: RockName; seed: number }) {
  const tier = useApp((s) => s.tier);
  const rock = useRock(name);
  const ref = useRef<InstancedMesh>(null);
  const count = COUNT[tier];
  const bodies = useMemo(() => layout(count, seed), [count, seed]);
  const material = useMemo(
    () =>
      rock &&
      new MeshStandardMaterial({
        map: rock.map,
        normalMap: rock.normalMap,
        aoMap: rock.armMap,
        roughnessMap: rock.armMap,
        color: new Color(1, 1, 1.04),
        roughness: 1,
        metalness: 0,
      }),
    [rock],
  );
  useEffect(() => () => material?.dispose(), [material]);

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const app = useApp.getState();
    const p = scrollState.progress;
    mesh.visible = app.loader.done && p > VISIBLE_FROM && p < VISIBLE_TO;
    if (!mesh.visible) return;
    const dt = app.reducedMotion ? 0 : Math.min(delta, 1 / 30);
    // Entering a project: the field shrinks away so the node has the frame.
    const fade = 1 - Math.min(1, portalState.t * 2.2);
    const list = mesh.userData.bodies as Body[];
    for (let i = 0; i < list.length; i++) {
      const body = list[i];
      body.angle += body.spin * dt;
      quaternion.setFromAxisAngle(UP, body.angle).premultiply(body.facing);
      matrix.compose(body.position, quaternion, scaleVector.setScalar(body.scale * fade));
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!rock || !material) return null;
  return (
    <instancedMesh
      key={count}
      ref={ref}
      args={[rock.geometry, material, count]}
      userData={{ bodies }}
      frustumCulled={false}
      visible={false}
    />
  );
}

/**
 * Scanned rocks drifting along the corridor, so the camera travels through
 * a place rather than past points of light.
 */
export function AsteroidField() {
  return (
    <>
      <Swarm name="rock-a" seed={11} />
      <Swarm name="rock-b" seed={29} />
      <Swarm name="rock-c" seed={47} />
    </>
  );
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Color,
  type Fog,
  Frustum,
  type InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Sphere,
  Vector3,
} from "three";
import type { RockName } from "@/components/rocks/loadRock";
import { useRock } from "@/components/rocks/useRock";
import { dampFactor, touch } from "@/lib/motion";
import { isOff } from "@/lib/perf";
import { portalState } from "@/lib/portal";
import { rangeOf } from "@/lib/ranges";
import { pointerState, scrollState, useApp, type Tier } from "@/lib/store";
import { stepRock, touchFrame } from "./rockTouch";

/** Pebbles: small, many, close to the camera's path, so near things pass faster than far ones. */
const PEBBLES: Record<Tier, number> = { high: 120, mid: 70, low: 0 };
/** Rocks per variant. */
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
/** Beyond this depth a rock is deep in the fog and is drawn from its simplified copy. */
const LOD_DEPTH = 18;

interface Body {
  position: Vector3;
  scale: number;
  /** Orientation that turns the rock's open underside away from the camera. */
  facing: Quaternion;
  /** Turn about the rock's own axis: starting angle and speed. */
  angle: number;
  spin: number;
  /** No two rocks quite the same grey: some cooler, some warmer. */
  color: Color;
}

const UP = new Vector3(0, 1, 0);

/** Deterministic, so the field is the same on every visit. */
function layout(count: number, seed: number, pebbles: boolean): Body[] {
  let state = seed;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => {
    const z = Z_FROM + (Z_TO - Z_FROM) * rand();
    // Mostly small, a few large.
    const scale = pebbles ? 0.04 + rand() * 0.08 : 0.35 + Math.pow(rand(), 2.4) * 2.4;
    // Kept off the camera's path: wider where the graph and the beam are,
    // and wider for big rocks so none crowds a project.
    const clear = pebbles ? 2.4 : (z < -84 ? 6.6 : z < -68 ? 8 : 6) + scale * 1.6;
    const radius = clear + Math.pow(rand(), 1.6) * (pebbles ? 4 : 9);
    const around = rand() * Math.PI * 2;
    const position = new Vector3(Math.cos(around) * radius, Math.sin(around) * radius * 0.7, z);
    // The scans are open underneath. Each rock's top points back at the
    // corridor and up the camera's approach, so the camera never gets behind it.
    const top = new Vector3(-position.x, -position.y, radius * (0.5 + rand() * 0.5)).normalize();
    const warm = Math.sin(i * 12.9898 + seed) * 0.5 + 0.5;
    const shade = 0.82 + 0.3 * (Math.sin(i * 4.1 + seed * 2) * 0.5 + 0.5);
    return {
      position,
      scale,
      facing: new Quaternion().setFromUnitVectors(UP, top),
      angle: rand() * Math.PI * 2,
      // Big rocks turn slowly.
      spin: ((rand() - 0.5) * 0.2) / (0.4 + scale),
      color: new Color(shade * (0.94 + 0.12 * warm), shade, shade * (1.06 - 0.12 * warm)),
    };
  });
}

const matrix = new Matrix4();
const quaternion = new Quaternion();
const scaleVector = new Vector3();
const viewProjection = new Matrix4();
const frustum = new Frustum();
const sphere = new Sphere();
const forward = new Vector3();
const offset = new Vector3();
const shown = new Vector3();

/** Hands the slots actually written this frame to the GPU, and hides the mesh when there are none. */
function commit(mesh: InstancedMesh, count: number) {
  mesh.count = count;
  mesh.visible = count > 0;
  if (count === 0) return;
  mesh.instanceMatrix.clearUpdateRanges();
  mesh.instanceMatrix.addUpdateRange(0, count * 16);
  mesh.instanceMatrix.needsUpdate = true;
  const colors = mesh.instanceColor;
  if (colors) {
    colors.clearUpdateRanges();
    colors.addUpdateRange(0, count * 3);
    colors.needsUpdate = true;
  }
}

/**
 * One kind of rock. Each frame it draws only the rocks the camera can see:
 * inside the view and nearer than the fog's far edge. Near ones use the full
 * scan, far ones its simplified copy (pebbles always do).
 */
function Swarm({ name, seed, pebbles = false }: { name: RockName; seed: number; pebbles?: boolean }) {
  const tier = useApp((s) => s.tier);
  const rock = useRock(name);
  const near = useRef<InstancedMesh>(null);
  const far = useRef<InstancedMesh>(null);
  const count = (pebbles ? PEBBLES : COUNT)[tier];
  const offsets = useRef(new Float32Array(0));
  const prevZ = useRef(new Float32Array(0));
  const bodies = useMemo(() => layout(count, seed, pebbles), [count, seed, pebbles]);
  // Present from the start, so shaders are compiled with per-rock colour.
  const colors = useMemo(() => [new Float32Array(count * 3).fill(1), new Float32Array(count * 3).fill(1)], [count]);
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

  useFrame((frame, delta) => {
    const meshes = [near.current, far.current];
    const app = useApp.getState();
    const p = scrollState.progress;
    const active = app.loader.done && p > VISIBLE_FROM && p < VISIBLE_TO;
    if (!active) {
      prevZ.current.fill(Number.NaN);
      for (const mesh of meshes) if (mesh) mesh.visible = false;
      return;
    }
    const dt = app.reducedMotion ? 0 : Math.min(delta, 1 / 30);
    // Entering a project: the field shrinks away so the node has the frame.
    const fade = 1 - Math.min(1, portalState.t * 2.2);
    const camera = frame.camera;
    camera.updateMatrixWorld();
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(viewProjection);
    camera.getWorldDirection(forward);
    const fogFar = (frame.scene.fog as Fog | null)?.far ?? Infinity;

    // Pointer push and pass-by sound: the per-instance state lives in refs.
    if (offsets.current.length !== count * 3) {
      offsets.current = new Float32Array(count * 3);
      prevZ.current = new Float32Array(count).fill(Number.NaN);
    }
    const tf = touchFrame;
    tf.view.copy(camera.matrixWorldInverse);
    tf.right.setFromMatrixColumn(camera.matrixWorld, 0);
    tf.up.setFromMatrixColumn(camera.matrixWorld, 1);
    tf.fx = camera.projectionMatrix.elements[0];
    tf.fy = camera.projectionMatrix.elements[5];
    tf.width = frame.size.width;
    tf.height = frame.size.height;
    tf.mx = pointerState.px;
    tf.my = pointerState.py;
    tf.push = pointerState.active && pointerState.fine && !app.reducedMotion && !isOff("touch");
    tf.k = dampFactor(touch.rockReturn, Math.min(delta, 1 / 30));

    const filled = [0, 0];
    // Read through the mesh, so the per-frame turning is not a change to React state.
    const list = (far.current?.userData.bodies ?? []) as Body[];
    for (let i = 0; i < list.length; i++) {
      const body = list[i];
      body.angle += body.spin * dt;
      stepRock(i, body.position, body.scale, offsets.current, prevZ.current, shown);
      const reach = body.scale * fade;
      const depth = offset.subVectors(shown, camera.position).dot(forward);
      if (reach <= 0.0001 || depth < -reach || depth - reach > fogFar) continue;
      if (!frustum.intersectsSphere(sphere.set(shown, reach))) continue;
      const which = pebbles || depth > LOD_DEPTH ? 1 : 0;
      const mesh = meshes[which];
      if (!mesh) continue;
      quaternion.setFromAxisAngle(UP, body.angle).premultiply(body.facing);
      matrix.compose(shown, quaternion, scaleVector.setScalar(reach));
      mesh.setMatrixAt(filled[which], matrix);
      mesh.setColorAt(filled[which], body.color);
      filled[which]++;
    }
    meshes.forEach((mesh, which) => mesh && commit(mesh, filled[which]));
  });

  if (!rock || !material || count === 0) return null;
  const low = rock.low ?? rock.geometry;
  return (
    <>
      {!pebbles && (
        <instancedMesh
          key={`near-${count}`}
          ref={near}
          args={[rock.geometry, material, count]}
          frustumCulled={false}
          visible={false}
        >
          <instancedBufferAttribute attach="instanceColor" args={[colors[0], 3]} />
        </instancedMesh>
      )}
      <instancedMesh
        key={`far-${count}`}
        ref={far}
        args={[low, material, count]}
        userData={{ bodies }}
        frustumCulled={false}
        visible={false}
      >
        <instancedBufferAttribute attach="instanceColor" args={[colors[1], 3]} />
      </instancedMesh>
    </>
  );
}

/**
 * Scanned rocks drifting along the corridor, so the camera travels through
 * a place rather than past points of light.
 */
export function AsteroidField() {
  return (
    <>
      {!isOff("asteroids") && (
        <>
          <Swarm name="rock-a" seed={11} />
          <Swarm name="rock-b" seed={29} />
          <Swarm name="rock-c" seed={47} />
        </>
      )}
      {!isOff("pebbles") && <Swarm name="rock-a" seed={83} pebbles />}
    </>
  );
}

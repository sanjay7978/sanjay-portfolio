"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Color,
  DoubleSide,
  type InstancedMesh,
  Matrix4,
  type Mesh,
  MeshStandardMaterial,
  Quaternion,
  type ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { diskMix } from "@/components/particles/ParticleField";
import { useRock } from "@/components/rocks/useRock";
import { useDisposable } from "@/lib/dispose";
import { scrollState, useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { additive } from "@/materials/nodeMaterial";
import fragmentShader from "@/shaders/disk.frag.glsl";
import vertexShader from "@/shaders/disk.vert.glsl";
import noiseLib from "@/shaders/lib/noise.glsl";
import { DISK, FRONT_LAYER, HOLE } from "@/lib/world";

const fragment = `${noiseLib}\n${fragmentShader}`;
const LAYERS = [-1, 0, 1];
/** How far apart the sheets of gas sit, so the disk has thickness side-on. */
const LAYER_GAP = 0.07;
const ROCKS = 9;

const holeView = new Vector3();

/** The gas is also drawn in the pass that puts the disk's near half over the hole. */
const joinFrontLayer = (mesh: Mesh | null) => {
  mesh?.layers.enable(FRONT_LAYER);
};

/** Tells the shader which pass this is, and how far away the hole is. */
const markFront: Mesh["onBeforeRender"] = (_renderer, _scene, camera, _geometry, material) => {
  const uniforms = (material as ShaderMaterial).uniforms;
  uniforms.uFrontOnly.value = camera.layers.mask === 1 << FRONT_LAYER ? 1 : 0;
  uniforms.uHoleViewZ.value = holeView.set(...HOLE).applyMatrix4(camera.matrixWorldInverse).z;
};

/** The disk's gas: three thin sheets of sheared streaks under the particles. */
export function DiskGas() {
  const uniforms = useMemo(
    () =>
      LAYERS.map((layer) => ({
        uTime: { value: 0 },
        uMix: { value: 0 },
        uLayer: { value: layer },
        uRange: { value: new Vector2(DISK.inner * 0.92, DISK.outer * 1.12) },
        uAccent: { value: new Color(palette.accent) },
        uGlow: { value: new Color(palette.glow) },
        uFrontOnly: { value: 0 },
        uHoleViewZ: { value: 0 },
      })),
    [],
  );
  const clock = useRef(0);

  useFrame((frame, delta) => {
    if (!useApp.getState().reducedMotion) clock.current += Math.min(delta, 1 / 30);
    const mix = diskMix(scrollState.progress);
    frame.scene.traverse((object) => {
      const u = (object as { material?: { uniforms?: (typeof uniforms)[number] } }).material?.uniforms;
      if (!u?.uLayer) return;
      u.uTime.value = clock.current;
      u.uMix.value = mix;
    });
  });

  return (
    // The same tilt the particle disk uses.
    <group rotation={[DISK.tilt, 0, 0]}>
      {LAYERS.map((layer, i) => (
        <mesh
          key={layer}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, layer * LAYER_GAP, 0]}
          renderOrder={5}
          ref={joinFrontLayer}
          onBeforeRender={markFront}
        >
          <ringGeometry args={[DISK.inner * 0.92, DISK.outer * 1.12, 160, 1]} />
          <shaderMaterial
            vertexShader={vertexShader}
            fragmentShader={fragment}
            uniforms={uniforms[i]}
            side={DoubleSide}
            fog={false}
            {...additive}
          />
        </mesh>
      ))}
    </group>
  );
}

interface Orbiter {
  radius: number;
  angle: number;
  speed: number;
  height: number;
  scale: number;
  spin: number;
  turn: number;
}

const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const position = new Vector3();
const facing = new Quaternion();
const turnQ = new Quaternion();
const scaleVector = new Vector3();
const toCamera = new Vector3();

/** Deterministic orbits just outside the disk. */
function orbits(): Orbiter[] {
  let state = 97;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: ROCKS }, () => {
    const radius = DISK.outer * (1.15 + rand() * 0.9);
    return {
      radius,
      angle: rand() * Math.PI * 2,
      // Kepler again: nearer rocks go round faster.
      speed: 0.5 * Math.pow(DISK.inner / radius, 1.5),
      height: (rand() - 0.5) * 0.9,
      scale: 0.12 + Math.pow(rand(), 2) * 0.42,
      spin: (rand() - 0.5) * 0.5,
      turn: rand() * 6.28,
    };
  });
}

/** Rocks caught in orbit around the hole, lit by the disk they circle. */
export function InfallingRocks() {
  const rock = useRock("rock-b");
  const ref = useRef<InstancedMesh>(null);
  const list = useDisposable(() => ({ items: orbits(), dispose: () => undefined }));
  const material = useMemo(
    () =>
      rock &&
      new MeshStandardMaterial({
        map: rock.map,
        normalMap: rock.normalMap,
        aoMap: rock.armMap,
        roughnessMap: rock.armMap,
        roughness: 1,
        metalness: 0,
        fog: false,
      }),
    [rock],
  );
  useEffect(() => () => material?.dispose(), [material]);

  useFrame((frame, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const grow = diskMix(scrollState.progress);
    mesh.visible = grow > 0.01;
    if (!mesh.visible) return;
    const dt = useApp.getState().reducedMotion ? 0 : Math.min(delta, 1 / 30);
    const ct = Math.cos(DISK.tilt);
    const st = Math.sin(DISK.tilt);
    // The scans are open underneath, so every rock keeps its top to the camera.
    mesh.getWorldPosition(toCamera).sub(frame.camera.position).negate().normalize();
    facing.setFromUnitVectors(UP, toCamera);
    const items = mesh.userData.items as Orbiter[];
    for (let i = 0; i < items.length; i++) {
      const o = items[i];
      o.angle += o.speed * dt;
      o.turn += o.spin * dt;
      const x = Math.cos(o.angle) * o.radius;
      const z = Math.sin(o.angle) * o.radius;
      position.set(x, o.height * ct - z * st, o.height * st + z * ct);
      turnQ.setFromAxisAngle(UP, o.turn).premultiply(facing);
      matrix.compose(position, turnQ, scaleVector.setScalar(o.scale * grow));
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!rock || !material) return null;
  return (
    <>
      <instancedMesh
        ref={ref}
        args={[rock.geometry, material, ROCKS]}
        userData={{ items: list.items }}
        frustumCulled={false}
        visible={false}
      />
      {/* The disk's own light on the rocks around it. */}
      <pointLight color={palette.accent} intensity={26} distance={16} decay={1.6} />
    </>
  );
}

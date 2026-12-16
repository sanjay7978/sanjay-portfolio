"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, DoubleSide, Object3D, type InstancedMesh } from "three";
import { palette } from "@/lib/tokens";
import { useDisposable } from "@/lib/dispose";
import { additive } from "@/materials/nodeMaterial";
import { makeSteel } from "@/materials/solid";
import fragmentShader from "@/shaders/nodes/envelope.frag.glsl";
import vertexShader from "@/shaders/nodes/envelope.vert.glsl";

const COUNT = 14;
const NET_RADIUS = 0.62;
const CYCLE = 11; // seconds from far orbit to caught
const CAUGHT_AT = 0.72;

const dummy = new Object3D();
const tint = new Color();
const white = new Color(palette.text);
const accent = new Color(palette.accent);

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** CI Doctor: failing builds caught by a net and sent back repaired. */
export function EnvelopeNode() {
  const mesh = useRef<InstancedMesh>(null);
  const uniforms = useMemo(() => ({}), []);
  const steel = useDisposable(() => makeSteel(0.25));

  useEffect(() => {
    // Give every instance a colour up front so the shader gets instanceColor.
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < COUNT; i++) m.setColorAt(i, white);
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state) => {
    const m = mesh.current;
    if (!m || !m.parent?.parent?.visible) return;
    const time = state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i++) {
      const phase = (time / CYCLE + i / COUNT) % 1;
      // Spiral inward, then stop on the net.
      const inward = smooth(0, CAUGHT_AT, phase);
      const radius = 1.55 + (NET_RADIUS - 1.55) * inward;
      const angle = Math.min(phase, CAUGHT_AT) * Math.PI * 2 * 2.4 + i * 2.4;
      const tilt = (i % 5) * 0.55 - 1.1;
      const x = Math.cos(angle) * radius;
      const flat = Math.sin(angle) * radius;
      dummy.position.set(x, flat * Math.sin(tilt), flat * Math.cos(tilt));
      // Face the camera whichever way the node has turned.
      m.parent.getWorldQuaternion(dummy.quaternion).invert().multiply(state.camera.quaternion);
      const caught = phase > CAUGHT_AT ? 1 : 0;
      const fade = smooth(0, 0.06, phase) * (1 - smooth(0.9, 1, phase));
      dummy.scale.setScalar(caught ? 0.8 : 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      tint.copy(caught ? accent : white).multiplyScalar(fade * (caught ? 1 : 0.8));
      m.setColorAt(i, tint);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <>
      {/* The net: three steel rings around a small core. */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} material={steel} rotation={[i === 0 ? Math.PI / 2 : 0.5 * i, i * 1.05, 0]}>
          <torusGeometry args={[NET_RADIUS, 0.014, 10, 80]} />
        </mesh>
      ))}
      <mesh material={steel}>
        <icosahedronGeometry args={[0.13, 2]} />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <planeGeometry args={[0.36, 0.25]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          side={DoubleSide}
          {...additive}
        />
      </instancedMesh>
    </>
  );
}

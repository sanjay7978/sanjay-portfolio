"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  type Group,
  type InstancedMesh,
  Matrix4,
  type Mesh,
  type MeshStandardMaterial,
  Quaternion,
  type ShaderMaterial,
  Vector3,
} from "three";
import { useModel } from "@/components/models/useModel";
import { useCoreDrag } from "@/components/scenes/coreDrag";
import { synapseMix } from "@/components/particles/ParticleField";
import { useDisposable } from "@/lib/dispose";
import { requestPrewarm } from "@/lib/prewarm";
import { coreMotion, dampFactor, orb as orbMotion } from "@/lib/motion";
import { scrollState, useApp } from "@/lib/store";
import { HERO_DISTANCE, HERO_OFFSET_X, HERO_OFFSET_Y, HERO_OFFSET_Y_PORTRAIT } from "@/lib/world";
import { makeMachinedMaterial, makeMoltenMaterial, type MachinedSet, type MoltenSet } from "@/materials/machined";
import { makeSteel } from "@/materials/solid";

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const Z = new Vector3(0, 0, 1);
/** The +Z plate turned onto each face of the cube; same order as scripts/blender/machined_core.py. */
const FACES = [
  new Quaternion(),
  new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI),
  new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
  new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2),
  new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2),
  new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -Math.PI / 2),
];
const NORMALS = FACES.map((face) => Z.clone().applyQuaternion(face));
/** A corner of the cube: turned toward the camera, so three plates and their seams face the viewer. */
const CORNER = new Vector3(1, 1, 1).normalize();
/** Plates facing the viewer open first; the three behind follow. */
const DELAYS = (() => {
  let front = 0;
  let back = 0;
  return NORMALS.map((n) =>
    n.dot(CORNER) > 0 ? coreMotion.stagger * front++ : coreMotion.backDelay + coreMotion.stagger * back++,
  );
})();

/** The core can be taken hold of in the hero only, before the dive opens it. */
const GRAB_UNTIL = 0.06;
const toCamera = new Vector3();
const held = new Quaternion();
const align = new Quaternion();
const spin = new Quaternion();
const swing = new Quaternion();
const turn = new Quaternion();
const axis = new Vector3();
const offset = new Vector3();
const unit = new Vector3(1, 1, 1);
const matrix = new Matrix4();

/**
 * The hero's solid heart: six machined plates around a molten centre. They
 * lock together after the name shatters into the orb, and part as the camera
 * dives in, so the camera enters the glow where the filaments begin.
 * Drawn at radius 1; HeroScene scales it.
 */
export function MachinedCore() {
  const plate = useModel("core-plate");
  const root = useRef<Group>(null);
  const plates = useRef<InstancedMesh>(null);
  const heart = useRef<Mesh>(null);
  const rings = useRef<Group>(null);
  const clock = useRef({ sinceDone: 0, heat: 0 });
  const material = useMemo(() => (plate ? makeMachinedMaterial(plate.ao) : null), [plate]);
  useEffect(() => () => material?.dispose(), [material]);
  // Shown only once its shaders are compiled: drawing it earlier would stall the frame.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!material) return;
    let alive = true;
    void requestPrewarm().then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [material]);
  const molten = useDisposable(makeMoltenMaterial);
  const steel = useDisposable(() => makeSteel(0.3));
  const drag = useCoreDrag(() => {
    const app = useApp.getState();
    return ready && app.loader.done && !app.reducedMotion && app.portal === "idle" && scrollState.progress < GRAB_UNTIL;
  });

  useFrame((frame, delta) => {
    const group = root.current;
    if (!group) return;
    group.visible = ready;
    if (!ready) return;
    const app = useApp.getState();
    const c = clock.current;
    const dt = Math.min(delta, 1 / 30);
    if (app.loader.done) c.sinceDone += dt;
    const reduced = app.reducedMotion;
    const time = frame.clock.elapsedTime;
    // It forms as the shattered name gathers into the orb.
    const formed = reduced ? 1 : Math.min(1, Math.max(0, (c.sinceDone - orbMotion.formDelay) / orbMotion.formRamp));
    const eased = formed * formed * (3 - 2 * formed);
    c.heat += (eased - c.heat) * dampFactor(2, dt);
    const dive = synapseMix(scrollState.progress);

    // A corner toward the hero camera, turning slowly about that line.
    const portrait = frame.size.width < frame.size.height;
    toCamera
      .set(
        portrait ? 0 : HERO_OFFSET_X,
        portrait ? HERO_OFFSET_Y_PORTRAIT : HERO_OFFSET_Y,
        portrait ? HERO_DISTANCE.portrait : HERO_DISTANCE.landscape,
      )
      .normalize();
    align.setFromUnitVectors(CORNER, toCamera);
    spin.setFromAxisAngle(toCamera, reduced ? 0 : time * coreMotion.spin);
    // Turned by the visitor's drag, on top of its own slow turn.
    drag.step(frame.camera, dt, reduced, held);
    group.quaternion.copy(held).multiply(spin).multiply(align);
    if (scrollState.progress >= GRAB_UNTIL && app.cursorHint === "drag") app.setCursorHint(null);

    const mesh = plates.current;
    if (mesh) {
      for (let i = 0; i < FACES.length; i++) {
        const open = smooth(DELAYS[i], DELAYS[i] + coreMotion.openSpan, dive);
        const apart = 1 - eased;
        const reach = Math.max(open * coreMotion.openReach, apart * coreMotion.assembleReach);
        // Each plate tilts back, away from the camera's line, like a petal opening.
        axis.crossVectors(NORMALS[i], CORNER);
        if (axis.lengthSq() < 1e-6) axis.set(1, 0, 0);
        swing.setFromAxisAngle(axis.normalize(), -(open * coreMotion.openSwing + apart * coreMotion.assembleSwing));
        turn.copy(swing).multiply(FACES[i]);
        offset.copy(NORMALS[i]).multiplyScalar(reach);
        mesh.setMatrixAt(i, matrix.compose(offset, turn, unit));
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = eased > 0.001 && dive < 0.98;
      const setPlate = (mesh.material as MeshStandardMaterial).userData.set as MachinedSet;
      // The seams glow while the shell is closed; once a plate moves off, nothing leaks there.
      setPlate(c.heat * (0.75 + 0.25 * Math.sin(time * 1.3)) * (1 - smooth(0, 0.22, dive)));
    }

    // The centre brightens as it opens, then shrinks to a point as the camera
    // reaches it: that point is where the synapse filaments begin.
    // Not lit until the shell has closed around it.
    const shown = smooth(0.55, 1, eased);
    const size = (0.6 + 0.4 * eased) * (1 - smooth(0.35, 0.8, dive));
    const centre = heart.current;
    if (centre) {
      centre.scale.setScalar(size);
      centre.visible = size > 0.01 && shown > 0.001;
      const setMolten = (centre.material as ShaderMaterial).userData.set as MoltenSet;
      setMolten(time, shown * c.heat * (1 + 0.6 * smooth(0, 0.45, dive)));
    }
    const gimbal = rings.current;
    if (gimbal) {
      gimbal.visible = size > 0.01 && eased > 0.001;
      gimbal.scale.setScalar(Math.max(0.001, size));
      if (!reduced) {
        gimbal.rotation.y += dt * (0.12 + 1.4 * dive);
        gimbal.rotation.x += dt * 0.05;
      }
    }
  });

  return (
    <group ref={root} visible={false}>
      <mesh ref={heart} material={molten} visible={false}>
        <sphereGeometry args={[0.8, 48, 32]} />
      </mesh>
      {/* Two thin gimbal rings between the centre and the shell, seen when it opens. */}
      <group ref={rings} visible={false}>
        <mesh material={steel} rotation={[1.1, 0.3, 0]}>
          <torusGeometry args={[0.87, 0.016, 10, 96]} />
        </mesh>
        <mesh material={steel} rotation={[-0.4, 1.2, 0.5]}>
          <torusGeometry args={[0.87, 0.016, 10, 96]} />
        </mesh>
      </group>
      {plate && material && (
        <instancedMesh ref={plates} args={[plate.geometry, material, FACES.length]} frustumCulled={false} />
      )}
      {/* What the pointer takes hold of. Hidden: it is hit-tested, never drawn. */}
      <mesh visible={false} {...drag.handlers}>
        <sphereGeometry args={[1.05, 16, 12]} />
      </mesh>
    </group>
  );
}

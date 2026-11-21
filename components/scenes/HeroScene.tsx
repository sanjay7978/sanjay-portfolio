"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh, MeshStandardMaterial } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { synapseMix } from "@/components/particles/ParticleField";
import { makeEmberMaterial, type EmberSet } from "@/components/rocks/emberMaterial";
import { useRock } from "@/components/rocks/useRock";
import { dampFactor, orb as orbMotion } from "@/lib/motion";
import { isOff } from "@/lib/perf";
import { scrollState, useApp } from "@/lib/store";
import { CORE_RADIUS, ORB } from "@/lib/world";
import { Shards } from "./Shards";

// Stays through the about dive: the camera flies into the orb.
const RANGE = { start: 0, end: 0.2 };
/** Tips the rock's top (+y) toward the hero camera (+z). */
const FACE_CAMERA = 1.25;

/**
 * Scene 1. The particle field is the orb's atmosphere; this is its solid
 * heart, a scanned rock with molten veins. The veins are the one place the
 * accent lives in the hero.
 */
export function HeroScene() {
  const group = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const state = useRef({ sinceDone: 0, heat: 0 });
  useRangeVisible(group, RANGE);
  const rock = useRock("core");
  const ember = useMemo(() => (rock ? makeEmberMaterial(rock) : null), [rock]);
  useEffect(() => () => ember?.dispose(), [ember]);

  useFrame((frame, delta) => {
    const mesh = core.current;
    if (!group.current?.visible || !mesh || !ember) return;
    const s = state.current;
    const dt = Math.min(delta, 1 / 30);
    s.sinceDone += dt;
    const reduced = useApp.getState().reducedMotion;
    // The core condenses once the shattered name has gathered into the orb.
    const formed = reduced ? 1 : Math.min(1, Math.max(0, (s.sinceDone - orbMotion.formDelay) / orbMotion.formRamp));
    const eased = formed * formed * (3 - 2 * formed);
    const dive = synapseMix(scrollState.progress);
    s.heat += (eased - s.heat) * dampFactor(2, dt);
    // As the camera dives in, the rock burns away ahead of it.
    // Gone well before the camera arrives, so nothing solid crosses the lens.
    const dissolve = Math.max(1 - eased, Math.min(1, dive * 2.6));
    const material = mesh.material as MeshStandardMaterial;
    (material.userData.set as EmberSet)(frame.clock.elapsedTime, s.heat, dissolve);
    mesh.visible = dissolve < 0.995;
    // The scan is open underneath, so the rock faces the camera and only
    // sways: a slow turn about its own axis plus a small wobble.
    const t = reduced ? 0 : frame.clock.elapsedTime;
    mesh.rotation.set(FACE_CAMERA + 0.16 * Math.sin(t * 0.21), t * 0.04, 0.12 * Math.sin(t * 0.17 + 1.3), "XZY");
  });

  return (
    <group ref={group} position={ORB}>
      {!isOff("core") && <Shards />}
      {rock && ember && !isOff("core") && (
        <mesh ref={core} geometry={rock.geometry} material={ember} scale={CORE_RADIUS} />
      )}
    </group>
  );
}

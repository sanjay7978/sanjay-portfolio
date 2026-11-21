"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3, type Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { isOff } from "@/lib/perf";
import { orbitState, useApp } from "@/lib/store";
import { HOLE, HOLE_RADIUS, LINK_ORBIT } from "@/lib/world";
import { DiskGas, InfallingRocks } from "./Infall";

// Present from the start of the approach: the hole is seen far off and grows.
const RANGE = { start: 0.84, end: 1 };
const SLOTS = orbitState.screen.length / 3;

const point = new Vector3();
const centre = new Vector3();

/**
 * Scene 6. The black hole itself is a black sphere. Its accretion disk is
 * the particle field over sheets of gas (Infall.tsx), rocks orbit it, and
 * the bending of light around it is the screen pass. This also tells the HTML where the orbiting links are.
 */
export function ContactScene() {
  const group = useRef<Group>(null);
  const angle = useRef(0);
  useRangeVisible(group, RANGE, 0);

  useFrame((state, delta) => {
    const screen = orbitState.screen;
    if (!group.current?.visible) {
      for (let i = 0; i < SLOTS; i++) screen[i * 3 + 2] = 0;
      return;
    }
    const { camera, size } = state;
    const moving = !orbitState.paused && !useApp.getState().reducedMotion;
    if (moving) angle.current += Math.min(delta, 1 / 30) * LINK_ORBIT.speed;

    centre.set(...HOLE);
    const holeDepth = centre.distanceTo(camera.position);
    // A tall screen has no room for a wide orbit: the links cross the hole instead.
    const radius = size.width < size.height ? LINK_ORBIT.portraitRadius : LINK_ORBIT.radius;
    const ct = Math.cos(LINK_ORBIT.tilt);
    const st = Math.sin(LINK_ORBIT.tilt);
    for (let i = 0; i < SLOTS; i++) {
      const a = angle.current + (i / SLOTS) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius;
      point.set(HOLE[0] + x, HOLE[1] - z * st, HOLE[2] + z * ct);
      const behind = point.distanceTo(camera.position) > holeDepth;
      point.project(camera);
      screen[i * 3] = (point.x * 0.5 + 0.5) * size.width;
      screen[i * 3 + 1] = (-point.y * 0.5 + 0.5) * size.height;
      // Links on the far side of the hole recede.
      screen[i * 3 + 2] = behind ? 0.6 : 1;
    }
  });

  return (
    <group ref={group} position={HOLE}>
      <mesh>
        <sphereGeometry args={[HOLE_RADIUS, 48, 48]} />
        <meshBasicMaterial color="#000000" fog={false} />
      </mesh>
      {!isOff("gas") && <DiskGas />}
      <InfallingRocks />
    </group>
  );
}

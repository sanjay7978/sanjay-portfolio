"use client";

import { useRef } from "react";
import type { Group } from "three";
import { useRangeVisible } from "@/components/canvas/hooks";
import { isOff } from "@/lib/perf";
import { CORE_RADIUS, ORB } from "@/lib/world";
import { MachinedCore } from "./MachinedCore";

// Stays through the about dive: the camera flies into the orb.
const RANGE = { start: 0, end: 0.2 };

/**
 * Scene 1. The particle field is the orb's atmosphere; at its heart is the
 * machined core, whose seams and molten centre are the one place the accent
 * lives in the hero.
 */
export function HeroScene() {
  const group = useRef<Group>(null);
  useRangeVisible(group, RANGE);
  return (
    <group ref={group} position={ORB}>
      {!isOff("core") && (
        <group scale={CORE_RADIUS}>
          <MachinedCore />
        </group>
      )}
    </group>
  );
}

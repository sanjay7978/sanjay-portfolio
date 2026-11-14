"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, Vector3 } from "three";
import { damp, dampFactor } from "@/lib/motion";
import { restProgress } from "@/lib/ranges";
import { pointerState, scrollState, useApp } from "@/lib/store";
import { buildRail, PROJECT_COUNT, railParam } from "@/lib/world";

const PARALLAX = { x: 0.18, y: 0.12 };

/** Scroll is time: samples a position spline and a look-at spline at progress. */
export function CameraRail() {
  const camera = useThree((s) => s.camera);
  const portrait = useThree((s) => s.size.width < s.size.height);
  const reducedMotion = useApp((s) => s.reducedMotion);

  const rail = useMemo(() => {
    const keys = buildRail(portrait);
    return {
      keys,
      position: new CatmullRomCurve3(keys.map((k) => new Vector3(...k.pos)), false, "centripetal"),
      look: new CatmullRomCurve3(keys.map((k) => new Vector3(...k.look)), false, "centripetal"),
    };
  }, [portrait]);

  const state = useRef({
    ready: false,
    look: new Vector3(),
    targetPosition: new Vector3(),
    targetLook: new Vector3(),
    parallax: { x: 0, y: 0 },
  });

  useEffect(() => {
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerState.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerState.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      pointerState.x = 0;
      pointerState.y = 0;
    };
  }, [reducedMotion]);

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.1);
    // Reduced motion: one static pose per section, no flight between them.
    const progress = reducedMotion
      ? restProgress(scrollState.progress, PROJECT_COUNT)
      : scrollState.progress;
    const u = railParam(rail.keys, progress);
    rail.position.getPoint(u, s.targetPosition);
    rail.look.getPoint(u, s.targetLook);

    const pk = dampFactor(damp.pointer, dt);
    s.parallax.x += (pointerState.x * PARALLAX.x - s.parallax.x) * pk;
    s.parallax.y += (pointerState.y * PARALLAX.y - s.parallax.y) * pk;
    s.targetPosition.x += s.parallax.x;
    s.targetPosition.y += s.parallax.y;

    const k = reducedMotion || !s.ready ? 1 : dampFactor(damp.camera, dt);
    camera.position.lerp(s.targetPosition, k);
    s.look.lerp(s.targetLook, k);
    camera.lookAt(s.look);
    s.ready = true;
  });

  return null;
}

"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";
import { fxState } from "@/lib/effects";
import { cssEase, damp, dampFactor, dur } from "@/lib/motion";
import { restProgress } from "@/lib/ranges";
import { pointerState, scrollState, useApp } from "@/lib/store";
import { portalAmounts, portalState } from "@/lib/portal";
import { buildRail, nodePosition, PROJECT_COUNT, railParam } from "@/lib/world";

const PARALLAX = { x: 0.18, y: 0.12 };
/** How far toward the node the camera travels when a project is open. */
const PORTAL_PUSH = 0.3;
const BASE_FOV = 45;
const HYPER_FOV = 38;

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
    node: new Vector3(),
    rest: -1,
  });

  useFrame((frame, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.1);
    // Reduced motion: one static pose per section, no flight between them.
    const progress = reducedMotion
      ? restProgress(scrollState.progress, PROJECT_COUNT)
      : scrollState.progress;
    // Reduced motion: the camera never flies. When the pose changes, the new
    // view fades up from black instead.
    if (reducedMotion && s.ready && progress !== s.rest) {
      frame.gl.domElement.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: dur.ui * 1000,
        easing: cssEase.reveal,
      });
    }
    s.rest = progress;
    const u = railParam(rail.keys, progress);
    rail.position.getPoint(u, s.targetPosition);
    rail.look.getPoint(u, s.targetLook);

    // Portal: the camera commits toward the node it is entering.
    if (portalState.t > 0) {
      const push = PORTAL_PUSH * portalAmounts(portalState.t).dim;
      s.node.set(...nodePosition(portalState.nodeIndex));
      s.targetPosition.lerp(s.node, push);
      s.targetLook.lerp(s.node, push);
    }

    const pk = dampFactor(damp.pointer, dt);
    // Parallax follows the mouse, or the tilt of a phone. A finger dragging
    // on a touch screen does not move the view.
    let px = 0;
    let py = 0;
    if (!reducedMotion) {
      if (pointerState.fine) [px, py] = [pointerState.x, pointerState.y];
      else if (pointerState.tilt) [px, py] = [pointerState.tiltX, pointerState.tiltY];
    }
    s.parallax.x += (px * PARALLAX.x - s.parallax.x) * pk;
    s.parallax.y += (py * PARALLAX.y - s.parallax.y) * pk;
    s.targetPosition.x += s.parallax.x;
    s.targetPosition.y += s.parallax.y;

    const k = reducedMotion || !s.ready ? 1 : dampFactor(damp.camera, dt);
    camera.position.lerp(s.targetPosition, k);
    s.look.lerp(s.targetLook, k);
    camera.lookAt(s.look);
    s.ready = true;

    // Hyperspace: the lens widens, so the stars pull away from the centre.
    const lens = frame.camera;
    if (lens instanceof PerspectiveCamera) {
      const fov = BASE_FOV + HYPER_FOV * (reducedMotion ? 0 : fxState.hyper);
      if (Math.abs(lens.fov - fov) > 0.01) {
        lens.fov = fov;
        lens.updateProjectionMatrix();
      }
    }
  });

  return null;
}

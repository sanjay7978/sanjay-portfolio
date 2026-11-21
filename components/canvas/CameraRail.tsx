"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";
import { fxState } from "@/lib/effects";
import { cssEase, damp, dampFactor, dur, enter, focus, weight } from "@/lib/motion";
import { restProgress } from "@/lib/ranges";
import { pointerState, scrollState, useApp } from "@/lib/store";
import { portalState } from "@/lib/portal";
import { buildRail, nodePosition, PROJECT_COUNT, railParam } from "@/lib/world";

const PARALLAX = { x: 0.18, y: 0.12 };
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
      position: new CatmullRomCurve3(
        keys.map((k) => new Vector3(...k.pos)),
        false,
        "centripetal",
      ),
      look: new CatmullRomCurve3(
        keys.map((k) => new Vector3(...k.look)),
        false,
        "centripetal",
      ),
    };
  }, [portrait]);

  const state = useRef({
    ready: false,
    look: new Vector3(),
    targetPosition: new Vector3(),
    targetLook: new Vector3(),
    parallax: { x: 0, y: 0 },
    node: new Vector3(),
    inside: new Vector3(),
    aim: new Vector3(),
    rest: -1,
    /** The camera's velocity along its spring, world units per second. */
    velocity: new Vector3(),
    pull: new Vector3(),
    last: new Vector3(),
  });

  useFrame((frame, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.1);
    // Reduced motion: one static pose per section, no flight between them.
    const progress = reducedMotion ? restProgress(scrollState.progress, PROJECT_COUNT) : scrollState.progress;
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

    // Portal: the camera flies into the node and stays there. It aims
    // beside the node (below it on a tall screen), which leaves the rest of
    // the frame for the project page.
    const t = portalState.t;
    if (t > 0) {
      s.node.set(...nodePosition(portalState.nodeIndex));
      const side = Math.sign(s.node.x) || 1;
      if (portrait) {
        s.aim.set(s.node.x, s.node.y - enter.aimBelowPortrait, s.node.z);
        s.inside.set(s.node.x, s.node.y - enter.aimBelowPortrait * 0.6, s.node.z + enter.distancePortrait);
      } else {
        s.aim.set(s.node.x - side * enter.aimAside, s.node.y, s.node.z);
        s.inside.set(s.node.x - side * enter.aimAside * 0.55, s.node.y + 0.12, s.node.z + enter.distance);
      }
      s.targetPosition.lerp(s.inside, t);
      s.targetLook.lerp(s.aim, t);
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
    s.last.copy(camera.position);
    if (k === 1 || camera.position.distanceTo(s.targetPosition) > weight.snap) {
      // A jump (or reduced motion): ease, with no spring to overshoot.
      camera.position.lerp(s.targetPosition, k);
      s.velocity.set(0, 0, 0);
    } else {
      // Weight: a spring that runs a little past each stop and settles back.
      s.pull.subVectors(s.targetPosition, camera.position).multiplyScalar(weight.stiffness);
      s.velocity.addScaledVector(s.pull.addScaledVector(s.velocity, -weight.damping), dt);
      camera.position.addScaledVector(s.velocity, dt);
    }
    s.look.lerp(s.targetLook, k);
    // For the dust's streaks: how fast the camera is really moving.
    const v = fxState.velocity;
    if (dt > 0) {
      const vk = dampFactor(12, dt);
      v.x += ((camera.position.x - s.last.x) / dt - v.x) * vk;
      v.y += ((camera.position.y - s.last.y) / dt - v.y) * vk;
      v.z += ((camera.position.z - s.last.z) / dt - v.z) * vk;
    }
    camera.lookAt(s.look);

    // Depth of field keeps what the camera looks at sharp: inside a project,
    // the node itself, with the aperture opening as the camera flies in.
    const lookDistance = camera.position.distanceTo(s.look);
    const target = t > 0 ? lookDistance + (camera.position.distanceTo(s.node) - lookDistance) * t : lookDistance;
    fxState.focus += (target - fxState.focus) * (reducedMotion || !s.ready ? 1 : dampFactor(focus.follow, dt));
    fxState.aperture = 1 + (focus.inside - 1) * t;
    fxState.band = focus.band + (focus.bandInside - focus.band) * t;
    s.ready = true;

    // Hyperspace: the lens widens, so the stars pull away from the centre.
    const lens = frame.camera;
    if (lens instanceof PerspectiveCamera) {
      // Entering a project: the view swells through the flight and settles wide.
      const swell = reducedMotion ? 0 : enter.fovSwell * Math.sin(Math.PI * t);
      const fov = BASE_FOV + HYPER_FOV * (reducedMotion ? 0 : fxState.hyper) + swell + enter.fovInside * t;
      if (Math.abs(lens.fov - fov) > 0.01) {
        lens.fov = fov;
        lens.updateProjectionMatrix();
      }
    }
  });

  return null;
}

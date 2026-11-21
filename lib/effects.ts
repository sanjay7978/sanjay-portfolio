import gsap from "gsap";
import { dur } from "./motion";
import { rangeOf } from "./ranges";
import { restoreScroll } from "./scroll";
import { scrollState, useApp } from "./store";

/** Full-screen effects that are not tied to a route. */
export const fxState = {
  /** Hyperspace streaks, 0..1..0. Read by the screen pass and the camera. */
  hyper: 0,
  /** Set by the jump: the particle field should take its place at once. */
  snapField: false,
  /** Distance to what the camera looks at, kept sharp by depth of field. Written by CameraRail. */
  focus: 6.5,
  /** How far the aperture is open: 1 on the scroll, wider inside a project. Written by CameraRail. */
  aperture: 1,
  /** Share of the focus distance kept sharp either side of it. Written by CameraRail. */
  band: 0.3,
  /** The camera's velocity in world units per second. Written by CameraRail. */
  velocity: { x: 0, y: 0, z: 0 },
};

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** How strongly the black hole bends the frame, from scroll progress. */
export function lensAmount(progress: number): number {
  const start = rangeOf("dark").start;
  return smooth(start, rangeOf("contact").start + 0.06, progress);
}

let jumping = false;

/**
 * The easter egg. Streaks build, the scroll position jumps under them, and
 * the streaks fall away. It lands at the black hole; from there it jumps
 * back to the start.
 */
export function hyperspaceJump() {
  const app = useApp.getState();
  if (jumping || app.mode !== "universe" || app.portal !== "idle" || !app.loader.done) return;
  const destination = scrollState.progress > 0.9 ? 0 : 0.985;
  if (app.reducedMotion) {
    restoreScroll(destination);
    return;
  }
  jumping = true;
  app.setHyperspace(true);
  gsap
    .timeline({
      onComplete: () => {
        jumping = false;
        useApp.getState().setHyperspace(false);
      },
    })
    .to(fxState, { hyper: 1, duration: dur.ui, ease: "power2.in" })
    .call(() => {
      restoreScroll(destination);
      // Otherwise the particles would spend a second flying across the world.
      fxState.snapField = true;
    })
    .to(fxState, { hyper: 0, duration: dur.sceneMin * 0.7, ease: "expo.out" });
}

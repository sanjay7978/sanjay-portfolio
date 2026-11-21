import { Matrix4, Vector3 } from "three";
import { cues } from "@/lib/sfx";
import { touch } from "@/lib/motion";

/** Per-frame inputs, filled by the swarm once per frame (module-level so nothing is allocated). */
export const touchFrame = {
  view: new Matrix4(),
  right: new Vector3(),
  up: new Vector3(),
  /** Projection scale on x and y, and the canvas size in CSS pixels. */
  fx: 1,
  fy: 1,
  width: 1,
  height: 1,
  /** Pointer in CSS pixels, and whether it may push rocks at all. */
  mx: 0,
  my: 0,
  push: false,
  /** Share of the remaining distance closed this frame (from dampFactor). */
  k: 0,
};

const view = new Vector3();
/** Rocks smaller than this are never heard passing. */
const PASS_MIN_SCALE = 0.8;
const PASS_FULL_SCALE = 2;
/** A jump in depth larger than this in one frame is a scroll leap, not a pass. */
const PASS_MAX_STEP = 8;

/**
 * Moves rock `i`'s offset toward its pointer push (or toward zero) and
 * writes the displaced position to `out`. Also fires the pass-by cue when a
 * rock crosses the camera's plane close to its side.
 */
export function stepRock(
  i: number,
  base: Vector3,
  scale: number,
  offsets: Float32Array,
  prevZ: Float32Array,
  out: Vector3,
) {
  const f = touchFrame;
  view.copy(base).applyMatrix4(f.view);
  const vz = view.z;

  // Pass-by: z < 0 is in front of the camera.
  const prev = prevZ[i];
  prevZ[i] = vz;
  if (scale >= PASS_MIN_SCALE && prev < 0 && vz >= 0 && vz - prev < PASS_MAX_STEP) {
    const lateral = Math.hypot(view.x, view.y);
    if (lateral < touch.passReach) {
      const close = 1 - lateral / touch.passReach;
      const size = Math.min(1, scale / PASS_FULL_SCALE);
      cues.pass(Math.max(-1, Math.min(1, view.x / touch.passReach)), close * (0.35 + 0.65 * size));
    }
  }

  // Push: away from the pointer in the screen plane, smoothly stronger when closer.
  let tx = 0;
  let ty = 0;
  const o = i * 3;
  if (f.push && vz < -0.1) {
    const sx = (0.5 + 0.5 * ((view.x * f.fx) / -vz)) * f.width;
    const sy = (0.5 - 0.5 * ((view.y * f.fy) / -vz)) * f.height;
    const dx = sx - f.mx;
    const dy = sy - f.my;
    const dist = Math.hypot(dx, dy);
    // Measured from the rock's edge, not its centre: a big rock must notice
    // a pointer on its rim, not only one over its middle.
    const radius = (scale * f.fy * 0.5 * f.height) / -vz;
    const gap = Math.max(0, dist - radius * 0.8);
    if (gap < touch.rockReach) {
      const t = 1 - gap / touch.rockReach;
      const strength = touch.rockPush * t * t * (3 - 2 * t);
      // Screen y points down, camera up points up.
      const nx = dist > 0.001 ? dx / dist : 1;
      const ny = dist > 0.001 ? -dy / dist : 0;
      tx = nx * strength;
      ty = ny * strength;
    }
  }
  const gx = f.right.x * tx + f.up.x * ty;
  const gy = f.right.y * tx + f.up.y * ty;
  const gz = f.right.z * tx + f.up.z * ty;
  offsets[o] += (gx - offsets[o]) * f.k;
  offsets[o + 1] += (gy - offsets[o + 1]) * f.k;
  offsets[o + 2] += (gz - offsets[o + 2]) * f.k;
  out.set(base.x + offsets[o], base.y + offsets[o + 1], base.z + offsets[o + 2]);
}

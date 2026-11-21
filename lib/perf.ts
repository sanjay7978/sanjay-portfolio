/**
 * Performance measurement and test switches.
 *
 * `?stats` shows a read-out of frame time, main-thread time, draw calls
 * and triangles, and exposes everything measured as `window.__perf` for test
 * scripts. `?off=asteroids,pebbles,...` switches parts of the world off, to
 * find out what each one costs. Neither changes anything without its flag.
 */

const params = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);

/** Parts of the world that `?off=` can switch off. */
export type PerfPart =
  | "asteroids"
  | "pebbles"
  | "env"
  | "post"
  | "bloom"
  | "front"
  | "particles"
  | "dust"
  | "core"
  | "nodes"
  | "gas"
  | "dof"
  | "haze"
  | "shafts"
  | "touch";

export const perfFlags = {
  stats: params.has("stats"),
  off: new Set(
    (params.get("off") ?? "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
  ),
};

export const isOff = (part: PerfPart) => perfFlags.off.has(part);

/** How many recent frames the rolling measurements keep. */
export const RING = 120;

export interface Hitch {
  /** Scroll progress when it happened. */
  at: number;
  ms: number;
  scene: string;
  route: string;
}

/** Filled by FrameProbe every frame; read by the stats panel, the slow-frame guard and test scripts. */
export const perfState = {
  /** Time between the starts of consecutive frames, ms. */
  interval: new Float32Array(RING),
  /** Main-thread time of the frame's own work (updates and draw submission), ms. */
  cpu: new Float32Array(RING),
  frames: 0,
  /** The GPU as the browser reports it. */
  renderer: "",
  dpr: 1,
  tier: "",
  calls: 0,
  triangles: 0,
  programs: 0,
  geometries: 0,
  textures: 0,
  /** Frames that took longer than HITCH_MS, newest last (at most 60 kept). */
  hitches: [] as Hitch[],
  /** True once slow frames were found to be cheap (the GPU finished early, the main thread was idle): the browser is holding the frame rate down, not the device. */
  capped: false,
  /** What the slow-frame guard is doing, for the read-out. */
  guard: { state: "waiting", fps: 0, fenceSamples: 0, fenceFast: 0 },
  /** Every quality step-down, and why. */
  declines: [] as { from: string; reason: string }[],
};

export const HITCH_MS = 50;

/** Mean of the newest `count` values of a ring buffer. */
export function recentMean(ring: Float32Array, filled: number, count = RING): number {
  const n = Math.min(count, filled, RING);
  if (n === 0) return NaN;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += ring[(filled - 1 - i + RING) % RING];
  return sum / n;
}

/** A percentile (0..1) of the newest `count` values of a ring buffer. */
export function recentPercentile(ring: Float32Array, filled: number, p: number, count = RING): number {
  const n = Math.min(count, filled, RING);
  if (n === 0) return NaN;
  const values: number[] = [];
  for (let i = 0; i < n; i++) values.push(ring[(filled - 1 - i + RING) % RING]);
  values.sort((a, b) => a - b);
  return values[Math.min(n - 1, Math.floor(p * n))];
}

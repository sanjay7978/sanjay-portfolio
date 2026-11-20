"use client";

import { useEffect, useRef } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import { HITCH_MS, perfFlags, perfState, RING, recentPercentile } from "@/lib/perf";
import { scrollState, useApp } from "@/lib/store";
import { lowerTier } from "@/lib/tier";
import { mountStatsPanel } from "./statsPanel";

/**
 * The slow-frame guard. If most of two seconds run below `slowFps`, quality
 * steps down one tier, and never steps back up in the same visit.
 */
const GUARD = {
  sampleMs: 250,
  samples: 8,
  slowFps: 45,
  slowShare: 0.75,
  /** Wait this long after a step-down or a return to the tab. */
  graceMs: 3000,
  /** After the loader, models are still arriving and compiling: wait longer. */
  startGraceMs: 6000,
  /**
   * The GPU counts as keeping up if it finishes a frame's work within this
   * share of the frame interval. Not a fixed time: a GPU whose frame rate is
   * held down by the browser lowers its clock, so the same work takes longer.
   */
  fenceShare: 0.6,
  fenceSamples: 12,
  /** At least this share of readings done in time: the GPU keeps up. */
  fastShare: 0.8,
  /** At most this share done in time: the GPU is the bottleneck. In between, look again. */
  busyShare: 0.5,
  /** Give up waiting for readings after this long, and step down. */
  checkMs: 3000,
  /** Below this, step straight down to the lowest tier. */
  veryLowFps: 20,
  /** After finding the browser holding the rate down, look again this much later. */
  recheckMs: 10000,
} as const;

interface Probe {
  gl: RootState["gl"] | null;
  context: WebGL2RenderingContext | null;
  autoReset: boolean;
  start: number;
  last: number;
  interval: number;
  wasDone: boolean;
  graceUntil: number;
  windowStart: number;
  windowFrames: number;
  fps: number[];
  /** While deciding a step-down: is the GPU itself slow, or is the browser holding the frame rate down? */
  checking: boolean;
  checkStarted: number;
  waiting: boolean;
  fenceSamples: number;
  fenceFast: number;
}

function setUp(p: Probe, gl: RootState["gl"]) {
  p.gl = gl;
  // Count every pass of a frame (simulation, scene, bloom, final), not just the last one.
  p.autoReset = gl.info.autoReset;
  gl.info.autoReset = false;
  p.context = gl.getContext() as WebGL2RenderingContext;
  const debug = p.context.getExtension("WEBGL_debug_renderer_info");
  perfState.renderer = debug ? String(p.context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "unknown";
}

/**
 * Drops a fence after this frame's commands and looks at it part-way to the
 * next frame. If the GPU has already finished, it is not what keeps the rate down.
 * Non-blocking; only runs while a step-down is being decided.
 */
function sampleFence(p: Probe) {
  const gl = p.context;
  if (!gl || p.waiting) return;
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) return;
  // Send the frame's commands now, so the reading measures the GPU, not the queue.
  gl.flush();
  p.waiting = true;
  const sent = performance.now();
  const wait = Math.max(8, recentPercentile(perfState.interval, perfState.frames, 0.5, 30) * GUARD.fenceShare);
  window.setTimeout(() => {
    p.waiting = false;
    const waited = performance.now() - sent;
    const done = gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED;
    gl.deleteSync(sync);
    // A reading taken late says nothing about the budget.
    if (waited > wait + 5) return;
    p.fenceSamples++;
    if (done) p.fenceFast++;
  }, wait);
}

function stepDown(p: Probe, now: number, reason: string) {
  const app = useApp.getState();
  perfState.declines.push({ from: app.tier, reason });
  // Far too slow for one step to be enough: go straight to the lightest tier.
  const median = [...p.fps].sort((a, b) => a - b)[Math.floor(p.fps.length / 2)] ?? 60;
  app.setTier(median < GUARD.veryLowFps ? "low" : lowerTier(app.tier));
  p.graceUntil = now + GUARD.graceMs;
  p.fps.length = 0;
}

function guard(p: Probe, now: number) {
  const app = useApp.getState();
  const idle = !app.loader.done || document.hidden || app.tier === "low";
  if (app.loader.done && !p.wasDone) p.graceUntil = now + GUARD.startGraceMs;
  p.wasDone = app.loader.done;
  perfState.guard.state = idle ? "idle" : now < p.graceUntil ? "waiting" : p.checking ? "checking the GPU" : "watching";
  perfState.guard.fenceSamples = p.fenceSamples;
  perfState.guard.fenceFast = p.fenceFast;
  if (idle || now < p.graceUntil) {
    p.windowStart = now;
    p.windowFrames = 0;
    p.fps.length = 0;
    p.checking = false;
    return;
  }

  if (p.checking) {
    sampleFence(p);
    if (p.fenceSamples >= GUARD.fenceSamples) {
      p.checking = false;
      const interval = recentPercentile(perfState.interval, perfState.frames, 0.5, 30);
      const mainThread = recentPercentile(perfState.cpu, perfState.frames, 0.5, 30);
      const fast = p.fenceFast / p.fenceSamples;
      if (fast >= GUARD.fastShare && mainThread < interval * 0.5) {
        // Cheap frames, slow rate: an energy saver or a background tab. Keep the quality.
        perfState.capped = true;
        p.graceUntil = now + GUARD.recheckMs;
        p.fps.length = 0;
      } else if (fast <= GUARD.busyShare) {
        stepDown(p, now, "the GPU could not keep up");
      } else if (mainThread >= interval * 0.6) {
        stepDown(p, now, "the main thread could not keep up");
      } else {
        // Mixed readings, often from loading work: decide on a later look.
        p.graceUntil = now + GUARD.graceMs;
        p.fps.length = 0;
      }
    } else if (now - p.checkStarted > GUARD.checkMs) {
      p.checking = false;
      stepDown(p, now, "slow, and the GPU could not be checked");
    }
    return;
  }

  p.windowFrames++;
  const span = now - p.windowStart;
  if (span < GUARD.sampleMs) return;
  p.fps.push((p.windowFrames * 1000) / span);
  perfState.guard.fps = Math.round(p.fps[p.fps.length - 1]);
  p.windowStart = now;
  p.windowFrames = 0;
  if (p.fps.length > GUARD.samples) p.fps.shift();
  if (p.fps.length < GUARD.samples) return;
  const slow = p.fps.filter((fps) => fps < GUARD.slowFps).length;
  if (slow < GUARD.samples * GUARD.slowShare) return;
  // Slow for two seconds. Before stepping down, find out whether the device is the reason.
  p.checking = true;
  p.checkStarted = now;
  p.fenceSamples = 0;
  p.fenceFast = 0;
}

/**
 * Times every frame, logs slow ones, and steps quality down when the device
 * cannot keep up. With `?stats` it also shows a read-out in the corner and
 * exposes the measurements as `window.__perf`.
 */
export function FrameProbe() {
  const probe = useRef<Probe>({
    gl: null,
    context: null,
    autoReset: true,
    start: 0,
    last: 0,
    interval: 0,
    wasDone: false,
    graceUntil: 0,
    windowStart: 0,
    windowFrames: 0,
    fps: [],
    checking: false,
    checkStarted: 0,
    waiting: false,
    fenceSamples: 0,
    fenceFast: 0,
  });

  useEffect(() => {
    const p = probe.current;
    // A hidden tab does not draw; the first frame back is not a slow frame.
    const onVisibility = () => {
      p.last = 0;
      p.graceUntil = performance.now() + GUARD.graceMs;
    };
    document.addEventListener("visibilitychange", onVisibility);
    const unmountPanel = perfFlags.stats ? mountStatsPanel() : null;
    if (perfFlags.stats) (window as unknown as { __perf: typeof perfState }).__perf = perfState;
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      unmountPanel?.();
      if (p.gl) p.gl.info.autoReset = p.autoReset;
      p.gl = null;
      p.context = null;
    };
  }, []);

  // Runs before every other frame callback.
  useFrame((frame) => {
    const p = probe.current;
    if (!p.gl) setUp(p, frame.gl);
    const now = performance.now();
    p.interval = p.last > 0 ? now - p.last : 0;
    p.last = now;
    p.start = now;
    frame.gl.info.reset();
  }, -1000);

  // Runs after the frame has been drawn (ScreenPass renders at priority 1).
  useFrame((frame) => {
    const p = probe.current;
    const now = performance.now();
    if (p.interval > 0) {
      const slot = perfState.frames % RING;
      perfState.interval[slot] = p.interval;
      perfState.cpu[slot] = now - p.start;
      perfState.frames++;
      if (p.interval > HITCH_MS && !document.hidden) {
        perfState.hitches.push({
          at: Math.round(scrollState.progress * 1000) / 1000,
          ms: Math.round(p.interval),
          scene: useApp.getState().activeScene,
          route: document.documentElement.dataset.route ?? "",
        });
        if (perfState.hitches.length > 60) perfState.hitches.shift();
      }
    }
    const info = frame.gl.info;
    perfState.calls = info.render.calls;
    perfState.triangles = info.render.triangles;
    perfState.programs = info.programs?.length ?? 0;
    perfState.geometries = info.memory.geometries;
    perfState.textures = info.memory.textures;
    perfState.dpr = frame.gl.getPixelRatio();
    perfState.tier = useApp.getState().tier;
    guard(p, now);
  }, 1000);

  return null;
}

"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { type Camera, Color, Vector2, Vector3 } from "three";
import { useDisposable } from "@/lib/dispose";
import { fxState, lensAmount } from "@/lib/effects";
import { dampFactor, haze } from "@/lib/motion";
import { isOff } from "@/lib/perf";
import { portalAmounts, portalState } from "@/lib/portal";
import { scrollState, useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import {
  BEAM_FROM,
  BEAM_TO,
  CORE_RADIUS,
  DISK,
  HOLE,
  HOLE_RADIUS,
  nodePosition,
  ORB,
  PROJECT_COUNT,
  SKILLS_CENTER,
  type Vec3,
} from "@/lib/world";
import { LAYERS, sortGlow } from "./glowLayer";
import { ScreenResources } from "./ScreenResources";
import type { HazeLight } from "./screenMaterials";

const size = new Vector2();
const origin = new Vector3();
const edge = new Vector3();
const toCamera = new Vector3();
const focusPoint = new Vector3();

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** 1 within `inner` of a point, fading to 0 at `outer`. */
const near = (camera: Camera, point: Vec3, inner: number, outer: number) =>
  1 - smooth(inner, outer, toCamera.set(...point).distanceTo(camera.position));

const color = (hex: string) => new Color(hex);
/**
 * Haze colours: warm white near light, cool in open air. Mostly the glow
 * colour, with only a little accent: lit air covers far more of the frame
 * than the accent's 5%.
 */
const warm = (accent: number) => color(palette.glow).lerp(color(palette.accent), accent);
const COOL = color(palette.glow).lerp(color(palette.muted), 0.6);
const AIR = color(palette.muted).lerp(color(palette.navy), 0.35);
const BEAM_MID: Vec3 = [
  (BEAM_FROM[0] + BEAM_TO[0]) / 2,
  (BEAM_FROM[1] + BEAM_TO[1]) / 2,
  (BEAM_FROM[2] + BEAM_TO[2]) / 2,
];
const NODES = Array.from({ length: PROJECT_COUNT }, (_, i) => nodePosition(i));
/** Glowing things are sorted onto their layer every this many frames (and on the first). */
const SORT_EVERY = 20;

const hazeLight = (position: Vec3, radius: number, c: Color): HazeLight => ({
  position,
  radius,
  color: c,
  strength: 0,
});

/** Where a light source sits on screen and how big it looks, if it is in front of the camera and near the frame. */
function onScreen(point: Vec3, radius: number, camera: Camera) {
  origin.set(...point).project(camera);
  if (origin.z > 1 || Math.abs(origin.x) > 1.2 || Math.abs(origin.y) > 1.2) return null;
  edge
    .set(...point)
    .addScaledVector(camera.up, radius)
    .project(camera);
  return { x: origin.x * 0.5 + 0.5, y: origin.y * 0.5 + 0.5, radius: Math.abs(edge.y - origin.y) * 0.5 };
}

/**
 * Takes over rendering (priority 1).
 *
 * High and mid tiers: the solid world and the glow layer are drawn apart
 * over one depth buffer. Depth of field blurs the solids, haze is lit
 * around the light sources, highlights bloom (and stream as light shafts
 * from the core and the disk), and a final pass composes the frame
 * (lensing, portal, hyperspace, vignette, grain).
 *
 * Low tier: the scene goes straight to the screen, at no extra cost, and
 * the final pass runs only while a portal, the black hole or the hyperspace
 * jump needs it.
 */
export function ScreenPass() {
  const resources = useDisposable(() => new ScreenResources());
  // Held in a memo so the frame callback reads it through a stable wrapper.
  const pass = useMemo(() => ({ current: resources }), [resources]);
  const live = useRef({
    frames: 0,
    glowRamp: 0,
    core: hazeLight(ORB, 1.5, warm(0.3)),
    node: hazeLight(NODES[0], 1.6, warm(0.2)),
    skills: hazeLight(SKILLS_CENTER, 3, COOL),
    beam: hazeLight(BEAM_MID, 2.5, warm(0.15)),
    hole: hazeLight(HOLE, 4.5, warm(0.35)),
    sorted: [] as HazeLight[],
  });

  useFrame((state, delta) => {
    const { gl, scene, camera } = state;
    const app = useApp.getState();
    const L = live.current;
    if (L.frames++ % SORT_EVERY === 0) sortGlow(scene);
    const t = portalState.t;
    const progress = scrollState.progress;
    const lens = lensAmount(progress);
    const hyper = app.reducedMotion ? 0 : fxState.hyper;
    const finish = app.tier === "low" || isOff("post") ? 0 : 1;
    // The first frames run every pass, so all their shaders compile behind
    // the loader (on the low tier too, where the final pass is otherwise
    // first needed at the black hole).
    const warmUp = L.frames <= 3;
    if (isOff("post") || (finish === 0 && t <= 0.0005 && lens <= 0.001 && hyper <= 0.001 && !warmUp)) {
      const mask = camera.layers.mask;
      camera.layers.mask = LAYERS.all;
      gl.setRenderTarget(null);
      gl.render(scene, camera);
      camera.layers.mask = mask;
      return;
    }

    const r = pass.current;
    gl.getDrawingBufferSize(size);
    r.resize(size.x, size.y, gl.getPixelRatio(), app.tier === "low");
    const dof = finish > 0 && !isOff("dof");
    r.renderWorld(gl, scene, camera, dof);
    if (dof) r.renderFocus(gl, camera, fxState);

    // Light for the haze and the shafts, by how close the camera is to each source.
    L.glowRamp += ((app.loader.done ? 1 : 0) - L.glowRamp) * dampFactor(1.5, Math.min(delta, 0.1));
    const coreDistance = toCamera.set(...ORB).distanceTo(camera.position);
    // Fades as the camera dives through the orb: inside it the glow would fill the frame.
    L.core.strength = L.glowRamp * (1 - smooth(9, 16, coreDistance)) * smooth(1.2, 3.5, coreDistance);
    // The node nearest what the camera is focused on (on the scroll, the
    // nearest node to the camera is often the one just passed, behind it).
    camera.getWorldDirection(focusPoint).multiplyScalar(fxState.focus).add(camera.position);
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < NODES.length; i++) {
      const d = toCamera.set(...NODES[i]).distanceTo(focusPoint);
      if (d < best) [best, nearest] = [d, i];
    }
    L.node.position = NODES[t > 0 ? portalState.nodeIndex : nearest];
    const fromFocus = t > 0 ? 0 : best;
    L.node.strength = 0.75 * (1 - smooth(3, 10, fromFocus)) * (1 + (haze.inside - 1) * t);
    L.skills.strength = 0.8 * near(camera, SKILLS_CENTER, 6, 18);
    L.beam.strength = 0.7 * near(camera, BEAM_MID, 6, 18);
    L.hole.strength = 0.65 * near(camera, HOLE, 14, 40);
    if (finish > 0 && !isOff("haze")) {
      L.sorted.length = 0;
      L.sorted.push(L.core, L.node, L.skills, L.beam, L.hole);
      L.sorted.sort((a, b) => b.strength - a.strength);
      r.renderHaze(gl, camera, L.sorted, AIR, app.reducedMotion ? 0 : state.clock.elapsedTime * haze.drift, t);
    }

    // Light shafts stream from the core in the hero and from the disk at the hole.
    let shafts = 0;
    let source: ReturnType<typeof onScreen> = null;
    if (finish > 0 && !isOff("shafts") && !isOff("bloom")) {
      const core = L.core.strength * (1 - smooth(0.02, 0.2, t));
      source = core >= lens ? onScreen(ORB, CORE_RADIUS * 1.05, camera) : onScreen(HOLE, DISK.outer, camera);
      shafts = source ? Math.max(core, lens) : 0;
      if (shafts <= 0.001) source = warmUp ? { x: 0.5, y: 0.5, radius: 0.1 } : null;
    }
    if (finish > 0 && !isOff("bloom")) r.renderBloom(gl, source);
    if (lens > 0.001 && !isOff("front")) r.renderFront(gl, scene, camera);

    const { warp, dim } = portalAmounts(t);
    origin.set(...nodePosition(portalState.nodeIndex)).project(camera);
    // Which way the node lies in the frame once inside: beside the page on
    // a wide screen, above it on a tall one.
    const towardNode: [number, number] =
      size.x < size.y ? [0, 1] : [Math.sign(nodePosition(portalState.nodeIndex)[0]) || 1, 0];
    const portal = {
      x: origin.x * 0.5 + 0.5,
      y: origin.y * 0.5 + 0.5,
      warp: app.reducedMotion ? 0 : warp,
      dim,
      towardNode,
    };
    // The hole's centre and apparent radius, measured on screen.
    origin.set(...HOLE).project(camera);
    edge
      .set(...HOLE)
      .addScaledVector(camera.up, HOLE_RADIUS)
      .project(camera);
    const hole = { x: origin.x * 0.5 + 0.5, y: origin.y * 0.5 + 0.5, size: Math.abs(edge.y - origin.y) * 0.5, lens };

    r.renderFinal(
      gl,
      { aspect: size.x / size.y, delta, portal, hole, hyper, finish, frozenGrain: app.reducedMotion, shafts },
      !isOff("bloom"),
    );
  }, 1);

  return null;
}

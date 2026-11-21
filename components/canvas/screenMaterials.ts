import {
  type Camera,
  Color,
  Matrix4,
  PerspectiveCamera,
  ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { enter, focus, haze as hazeTokens, post, shafts as shaftTokens } from "@/lib/motion";
import { palette } from "@/lib/tokens";
import type { Vec3 } from "@/lib/world";
import bloomShader from "@/shaders/bloom.frag.glsl";
import dofShader from "@/shaders/dof.frag.glsl";
import prefilterShader from "@/shaders/dof-prefilter.frag.glsl";
import hazeShader from "@/shaders/haze.frag.glsl";
import focusLib from "@/shaders/lib/focus.glsl";
import noiseLib from "@/shaders/lib/noise.glsl";
import vertexShader from "@/shaders/quad.vert.glsl";
import screenShader from "@/shaders/screen.frag.glsl";
import shaftsShader from "@/shaders/shafts.frag.glsl";
import tentShader from "@/shaders/tent.frag.glsl";

/** A full-screen pass: no depth, drawn once over the whole target. */
const pass = (fragmentShader: string, uniforms: ShaderMaterial["uniforms"]) =>
  new ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });

/** Uniforms of lib/focus.glsl, written each frame by ScreenResources. */
const focusUniforms = () => ({
  uNear: { value: 0.1 },
  uFar: { value: 220 },
  uFocus: { value: 6.5 },
  uAperture: { value: new Vector2(focus.near, focus.far) },
  uBand: { value: focus.band },
  uEdgeBlur: { value: focus.edge },
});

/**
 * The depth-of-field gather kernel: a centre sample and rings of 7 and 14
 * on a unit disc (22 samples, as Unity's "medium" bokeh).
 */
function discKernel(): Vector2[] {
  const kernel = [new Vector2()];
  for (const [count, radius, turn] of [
    [7, 0.5, 0],
    [14, 1, 0.5],
  ]) {
    for (let i = 0; i < count; i++) {
      const angle = ((i + turn) / count) * Math.PI * 2;
      kernel.push(new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
    }
  }
  return kernel;
}

export const makeBloom = () =>
  pass(bloomShader, {
    tInput: { value: null },
    tGlow: { value: null },
    uGlowOn: { value: 0 },
    uTexel: { value: new Vector2() },
    uDirection: { value: new Vector2() },
    uThreshold: { value: post.bloomThreshold },
    uMode: { value: 0 },
  });

export const makePrefilter = (scene: Texture, depth: Texture) =>
  pass(`#include <packing>\n${focusLib}\n${prefilterShader}`, {
    tScene: { value: scene },
    tDepth: { value: depth },
    uTexel: { value: new Vector2() },
    uOffset: { value: new Vector2() },
    uMaxBlur: { value: focus.maxBlur },
    uAspect: { value: 1 },
    ...focusUniforms(),
  });

export const makeDof = (input: Texture) =>
  pass(dofShader, {
    tInput: { value: input },
    uKernel: { value: discKernel() },
    uMaxBlur: { value: focus.maxBlur },
    uAspect: { value: 1 },
    uTexel: { value: new Vector2() },
  });

export const makeTent = (input: Texture) =>
  pass(tentShader, { tInput: { value: input }, uTexel: { value: new Vector2() } });

export const makeHaze = (depth: Texture, noise: Texture) =>
  pass(`#include <packing>\n${hazeShader}`, {
    tDepth: { value: depth },
    tNoise: { value: noise },
    uProjectionInverse: { value: new Matrix4() },
    uCameraWorld: { value: new Matrix4() },
    uNear: { value: 0.1 },
    uFar: { value: 220 },
    uReach: { value: 34 },
    uAmbient: { value: new Color() },
    uLights: { value: [0, 1, 2, 3].map(() => new Vector4()) },
    uLightColors: { value: [0, 1, 2, 3].map(() => new Color(0, 0, 0)) },
    uNoise: { value: 0 },
    uScale: { value: 0.1 },
    uDrift: { value: new Vector3() },
  });

export const makeShafts = (input: Texture) =>
  pass(shaftsShader, {
    tInput: { value: input },
    uCenter: { value: new Vector2(0.5, 0.5) },
    uRadius: { value: 0.1 },
    uAspect: { value: 1 },
    uDecay: { value: 0.95 },
    uSpread: { value: 0.6 },
  });

export interface FinalInputs {
  scene: Texture;
  glow: Texture;
  depth: Texture;
  dof: Texture;
  haze: Texture;
  shafts: Texture;
  bloom: Texture;
  front: Texture;
}

export const makeFinal = (inputs: FinalInputs) =>
  pass(`#include <packing>\n${noiseLib}\n${focusLib}\n${screenShader}`, {
    tScene: { value: inputs.scene },
    tGlow: { value: inputs.glow },
    uGlowOn: { value: 0 },
    tDepth: { value: inputs.depth },
    tDof: { value: inputs.dof },
    uDofOn: { value: 0 },
    uMaxBlur: { value: focus.maxBlur },
    uTexel: { value: new Vector2() },
    tHaze: { value: inputs.haze },
    uHazeOn: { value: 0 },
    tShafts: { value: inputs.shafts },
    uShafts: { value: 0 },
    tBloom: { value: inputs.bloom },
    tFront: { value: inputs.front },
    uFront: { value: 0 },
    uOrigin: { value: new Vector2(0.5, 0.5) },
    uAspect: { value: 1 },
    uWarp: { value: 0 },
    uDim: { value: 0 },
    uDimDir: { value: new Vector2(1, 0) },
    uDimRange: { value: new Vector2(enter.dimPage, enter.dimNode) },
    uTime: { value: 0 },
    uBase: { value: new Color(palette.base) },
    uGlow: { value: new Color(palette.glow) },
    uHole: { value: new Vector2(0.5, 0.5) },
    uHoleSize: { value: 0.1 },
    uLens: { value: 0 },
    uHyper: { value: 0 },
    uBloom: { value: 0 },
    uVignette: { value: 0 },
    uGrain: { value: 0 },
    uGrainSeed: { value: 0 },
    ...focusUniforms(),
  });

export interface FinishParams {
  aspect: number;
  delta: number;
  portal: { x: number; y: number; warp: number; dim: number; towardNode: [number, number] };
  hole: { x: number; y: number; size: number; lens: number };
  hyper: number;
  /** 0 = no finishing (low tier), 1 = bloom + vignette + grain. */
  finish: number;
  frozenGrain: boolean;
  /** How much of the light shafts to add. */
  shafts: number;
}

/** What the lens is focused on: distance, how open the aperture is, and the share kept sharp around the focus. */
export interface Lens {
  focus: number;
  aperture: number;
  band: number;
}

export interface HazeLight {
  position: Vec3;
  radius: number;
  color: Color;
  /** 0 = off. */
  strength: number;
}

/** The uniforms of lib/focus.glsl, for the prefilter and the final pass. */
export function writeFocus(material: ShaderMaterial, camera: Camera, lens: Lens, aspect: number) {
  const u = material.uniforms;
  if (camera instanceof PerspectiveCamera) {
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
  }
  u.uFocus.value = lens.focus;
  u.uAperture.value.set(focus.near * lens.aperture, focus.far * lens.aperture);
  u.uBand.value = lens.band;
  if (u.uAspect) u.uAspect.value = aspect;
}

/** Light sources, air and drift for the haze pass. */
export function writeHaze(
  material: ShaderMaterial,
  camera: Camera,
  lights: HazeLight[],
  ambient: Color,
  drift: number,
  inside: number,
) {
  const u = material.uniforms;
  if (camera instanceof PerspectiveCamera) {
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
  }
  u.uProjectionInverse.value.copy(camera.projectionMatrixInverse);
  u.uCameraWorld.value.copy(camera.matrixWorld);
  u.uReach.value = hazeTokens.reach;
  u.uAmbient.value.copy(ambient).multiplyScalar(hazeTokens.ambient * (1 + (hazeTokens.inside - 1) * inside));
  u.uNoise.value = hazeTokens.noise;
  u.uScale.value = 1 / hazeTokens.period;
  u.uDrift.value.set(drift * 0.7, drift * 0.25, -drift * 0.4);
  const positions = u.uLights.value as Vector4[];
  const colors = u.uLightColors.value as Color[];
  for (let i = 0; i < positions.length; i++) {
    const light = lights[i];
    if (!light || light.strength <= 0) {
      colors[i].setRGB(0, 0, 0);
      continue;
    }
    positions[i].set(...light.position, light.radius);
    colors[i].copy(light.color).multiplyScalar(light.strength * hazeTokens.light);
  }
}

/** Everything the final pass needs that changes per frame. */
export function writeFinish(material: ShaderMaterial, p: FinishParams, bloomOn: boolean) {
  const u = material.uniforms;
  u.uAspect.value = p.aspect;
  u.uTime.value += p.delta;
  u.uOrigin.value.set(p.portal.x, p.portal.y);
  u.uWarp.value = p.portal.warp;
  u.uDim.value = p.portal.dim;
  u.uDimDir.value.set(...p.portal.towardNode);
  u.uHole.value.set(p.hole.x, p.hole.y);
  u.uHoleSize.value = p.hole.size;
  u.uLens.value = p.hole.lens;
  if (p.hole.lens <= 0.001) u.uFront.value = 0;
  u.uHyper.value = p.hyper;
  u.uBloom.value = bloomOn ? post.bloom * p.finish : 0;
  u.uShafts.value = bloomOn ? shaftTokens.strength * p.shafts * p.finish : 0;
  u.uVignette.value = post.vignette * p.finish;
  u.uGrain.value = post.grain * p.finish;
  if (!p.frozenGrain) u.uGrainSeed.value = (u.uGrainSeed.value + 17.13) % 1000;
}

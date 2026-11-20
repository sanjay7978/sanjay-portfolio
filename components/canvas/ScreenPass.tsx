"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  type Camera,
  Color,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { useDisposable } from "@/lib/dispose";
import { fxState, lensAmount } from "@/lib/effects";
import { enter, post } from "@/lib/motion";
import { isOff } from "@/lib/perf";
import { portalAmounts, portalState } from "@/lib/portal";
import { scrollState, useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { FRONT_LAYER, HOLE, HOLE_RADIUS, nodePosition } from "@/lib/world";
import bloomShader from "@/shaders/bloom.frag.glsl";
import noiseLib from "@/shaders/lib/noise.glsl";
import vertexShader from "@/shaders/quad.vert.glsl";
import screenShader from "@/shaders/screen.frag.glsl";

const size = new Vector2();
const origin = new Vector3();
const edge = new Vector3();
const BLOOM_SCALE = 0.25;

const smallTarget = () =>
  new WebGLRenderTarget(2, 2, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });

export interface FinishParams {
  aspect: number;
  delta: number;
  portal: { x: number; y: number; warp: number; dim: number; towardNode: [number, number] };
  hole: { x: number; y: number; size: number; lens: number };
  hyper: number;
  /** 0 = no finishing (low tier), 1 = bloom + vignette + grain. */
  finish: number;
  chroma: number;
  frozenGrain: boolean;
}

/** Everything the pass owns, so it can be disposed as one resource. */
class ScreenResources {
  readonly target = new WebGLRenderTarget(2, 2, { type: HalfFloatType, samples: 2 });
  /** The near half of the disk, drawn again so it can go over the hole's shadow. */
  private readonly front = new WebGLRenderTarget(2, 2, { type: HalfFloatType });
  private readonly bloomA = smallTarget();
  private readonly bloomB = smallTarget();
  private readonly bloom = new ShaderMaterial({
    vertexShader,
    fragmentShader: bloomShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tInput: { value: null },
      uTexel: { value: new Vector2() },
      uDirection: { value: new Vector2() },
      uThreshold: { value: post.bloomThreshold },
      uMode: { value: 0 },
    },
  });
  private readonly final = new ShaderMaterial({
    vertexShader,
    fragmentShader: `${noiseLib}\n${screenShader}`,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tScene: { value: this.target.texture },
      tBloom: { value: this.bloomA.texture },
      tFront: { value: this.front.texture },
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
      uChroma: { value: 0 },
    },
  });
  private readonly quad = new Mesh(new PlaneGeometry(2, 2), this.final);
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  resize(width: number, height: number, pixelRatio: number, low: boolean) {
    // At a high pixel ratio the extra pixels already smooth the edges, so
    // multisampling would cost bandwidth for nothing. The low tier draws
    // off-screen only for the portal, the black hole and the jump, and
    // cannot afford it there either.
    const samples = pixelRatio >= 1.5 || low ? 0 : 2;
    if (this.target.samples !== samples) {
      this.target.dispose();
      this.target.samples = samples;
    }
    if (this.target.width === width && this.target.height === height) return;
    this.target.setSize(width, height);
    // The disk's near half is glow; half resolution is enough for it.
    this.front.setSize(Math.max(2, Math.round(width / 2)), Math.max(2, Math.round(height / 2)));
    const w = Math.max(2, Math.round(width * BLOOM_SCALE));
    const h = Math.max(2, Math.round(height * BLOOM_SCALE));
    this.bloomA.setSize(w, h);
    this.bloomB.setSize(w, h);
  }

  private pass(gl: WebGLRenderer, material: ShaderMaterial, output: WebGLRenderTarget | null) {
    this.quad.material = material;
    gl.setRenderTarget(output);
    gl.render(this.scene, this.camera);
  }

  /**
   * Draws only what is on the front layer (the disk, which then keeps just
   * its near half) onto black. The lens pass adds it over the hole's shadow.
   */
  renderFront(gl: WebGLRenderer, scene: Scene, camera: Camera) {
    const mask = camera.layers.mask;
    const background = scene.background;
    camera.layers.set(FRONT_LAYER);
    scene.background = null;
    gl.setRenderTarget(this.front);
    gl.setClearColor(0x000000, 1);
    gl.render(scene, camera);
    camera.layers.mask = mask;
    scene.background = background;
    this.final.uniforms.uFront.value = 1;
  }

  /** Bright pass, then two rounds of blur (the second wider). */
  renderBloom(gl: WebGLRenderer) {
    const u = this.bloom.uniforms;
    u.uMode.value = 0;
    u.tInput.value = this.target.texture;
    u.uTexel.value.set(1 / this.target.width, 1 / this.target.height);
    this.pass(gl, this.bloom, this.bloomA);

    u.uMode.value = 1;
    u.uTexel.value.set(1 / this.bloomA.width, 1 / this.bloomA.height);
    for (const spread of [1, 2.2]) {
      u.tInput.value = this.bloomA.texture;
      u.uDirection.value.set(spread, 0);
      this.pass(gl, this.bloom, this.bloomB);
      u.tInput.value = this.bloomB.texture;
      u.uDirection.value.set(0, spread);
      this.pass(gl, this.bloom, this.bloomA);
    }
  }

  renderFinal(gl: WebGLRenderer, p: FinishParams) {
    const u = this.final.uniforms;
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
    u.uBloom.value = isOff("bloom") ? 0 : post.bloom * p.finish;
    u.uVignette.value = post.vignette * p.finish;
    u.uGrain.value = post.grain * p.finish;
    u.uChroma.value = p.chroma;
    if (!p.frozenGrain) u.uGrainSeed.value = (u.uGrainSeed.value + 17.13) % 1000;
    this.pass(gl, this.final, null);
  }

  dispose() {
    this.target.dispose();
    this.front.dispose();
    this.bloomA.dispose();
    this.bloomB.dispose();
    this.bloom.dispose();
    this.final.dispose();
    this.quad.geometry.dispose();
  }
}

/**
 * Takes over rendering (priority 1).
 *
 * High and mid tiers: the scene is drawn to a texture, its highlights are
 * blurred into a bloom, and a final pass composes the frame (lensing,
 * portal, hyperspace, bloom, vignette, grain).
 *
 * Low tier: the scene goes straight to the screen, at no extra cost, and
 * the final pass runs only while a portal, the black hole or the hyperspace
 * jump needs it.
 */
export function ScreenPass() {
  const resources = useDisposable(() => new ScreenResources());
  // Held in a memo so the frame callback reads it through a stable wrapper.
  const pass = useMemo(() => ({ current: resources }), [resources]);

  useFrame((state, delta) => {
    const { gl, scene, camera } = state;
    const app = useApp.getState();
    const t = portalState.t;
    const lens = lensAmount(scrollState.progress);
    const hyper = app.reducedMotion ? 0 : fxState.hyper;
    const finish = app.tier === "low" || isOff("post") ? 0 : 1;
    if (isOff("post") || (finish === 0 && t <= 0.0005 && lens <= 0.001 && hyper <= 0.001)) {
      gl.setRenderTarget(null);
      gl.render(scene, camera);
      return;
    }

    const r = pass.current;
    gl.getDrawingBufferSize(size);
    r.resize(size.x, size.y, gl.getPixelRatio(), app.tier === "low");
    gl.setRenderTarget(r.target);
    gl.render(scene, camera);
    if (finish > 0 && !isOff("bloom")) r.renderBloom(gl);
    if (lens > 0.001 && !isOff("front")) r.renderFront(gl, scene, camera);

    const { warp, dim } = portalAmounts(t);
    origin.set(...nodePosition(portalState.nodeIndex)).project(camera);
    // Which way the node lies in the frame once inside: beside the page on
    // a wide screen, above it on a tall one.
    const towardNode: [number, number] = size.x < size.y ? [0, 1] : [Math.sign(nodePosition(portalState.nodeIndex)[0]) || 1, 0];
    const portal = { x: origin.x * 0.5 + 0.5, y: origin.y * 0.5 + 0.5, warp: app.reducedMotion ? 0 : warp, dim, towardNode };
    // The hole's centre and apparent radius, measured on screen.
    origin.set(...HOLE).project(camera);
    edge.set(...HOLE).addScaledVector(camera.up, HOLE_RADIUS).project(camera);
    const hole = { x: origin.x * 0.5 + 0.5, y: origin.y * 0.5 + 0.5, size: Math.abs(edge.y - origin.y) * 0.5, lens };

    r.renderFinal(gl, {
      aspect: size.x / size.y,
      delta,
      portal,
      hole,
      hyper,
      finish,
      chroma: app.tier === "high" && !app.reducedMotion ? post.chroma : 0,
      frozenGrain: app.reducedMotion,
    });
  }, 1);

  return null;
}

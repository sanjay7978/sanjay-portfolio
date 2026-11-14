"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Color,
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from "three";
import { useDisposable } from "@/lib/dispose";
import { fxState, lensAmount } from "@/lib/effects";
import { portalAmounts, portalState } from "@/lib/portal";
import { scrollState, useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { HOLE, HOLE_RADIUS, nodePosition } from "@/lib/world";
import noiseLib from "@/shaders/lib/noise.glsl";
import fragmentShader from "@/shaders/portal.frag.glsl";
import vertexShader from "@/shaders/quad.vert.glsl";

const size = new Vector2();
const origin = new Vector3();
const edge = new Vector3();

/** Everything the pass owns, so it can be disposed as one resource. */
class PortalResources {
  readonly target = new WebGLRenderTarget(2, 2, { type: HalfFloatType, samples: 2 });
  readonly material = new ShaderMaterial({
    vertexShader,
    fragmentShader: `${noiseLib}\n${fragmentShader}`,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tScene: { value: this.target.texture },
      uOrigin: { value: new Vector2(0.5, 0.5) },
      uAspect: { value: 1 },
      uWarp: { value: 0 },
      uDim: { value: 0 },
      uTime: { value: 0 },
      uBase: { value: new Color(palette.base) },
      uGlow: { value: new Color(palette.glow) },
      uHole: { value: new Vector2(0.5, 0.5) },
      uHoleSize: { value: 0.1 },
      uLens: { value: 0 },
      uHyper: { value: 0 },
    },
  });
  readonly quad = new Mesh(new PlaneGeometry(2, 2), this.material);
  readonly scene = new Scene();
  readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  update(aspect: number, delta: number, portal: { x: number; y: number; warp: number; dim: number }) {
    const u = this.material.uniforms;
    u.uOrigin.value.set(portal.x, portal.y);
    u.uAspect.value = aspect;
    u.uWarp.value = portal.warp;
    u.uDim.value = portal.dim;
    u.uTime.value += delta;
  }

  setHole(x: number, y: number, size: number, lens: number, hyper: number) {
    const u = this.material.uniforms;
    u.uHole.value.set(x, y);
    u.uHoleSize.value = size;
    u.uLens.value = lens;
    u.uHyper.value = hyper;
  }

  dispose() {
    this.target.dispose();
    this.material.dispose();
    this.quad.geometry.dispose();
  }
}

/**
 * Takes over rendering (priority 1). With nothing to do it draws the scene
 * straight to the screen, at no extra cost. During a portal, near the black
 * hole, or during the hyperspace jump, it draws the scene to a texture and
 * then a full-screen pass that bends it (see shaders/portal.frag.glsl).
 */
export function PortalPass() {
  const resources = useDisposable(() => new PortalResources());
  // Held in a memo so the frame callback reads it through a stable wrapper.
  const pass = useMemo(() => ({ current: resources }), [resources]);

  useFrame((state, delta) => {
    const { gl, scene, camera } = state;
    const t = portalState.t;
    const reduced = useApp.getState().reducedMotion;
    const lens = lensAmount(scrollState.progress);
    const hyper = reduced ? 0 : fxState.hyper;
    if (t <= 0.0005 && lens <= 0.001 && hyper <= 0.001) {
      gl.setRenderTarget(null);
      gl.render(scene, camera);
      return;
    }
    const r = pass.current;
    gl.getDrawingBufferSize(size);
    if (r.target.width !== size.x || r.target.height !== size.y) r.target.setSize(size.x, size.y);

    gl.setRenderTarget(r.target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);

    const { warp, dim } = portalAmounts(t);
    origin.set(...nodePosition(portalState.nodeIndex)).project(camera);
    r.update(size.x / size.y, delta, {
      x: origin.x * 0.5 + 0.5,
      y: origin.y * 0.5 + 0.5,
      warp: reduced ? 0 : warp,
      dim,
    });
    // The hole's centre and apparent radius, measured on screen.
    origin.set(...HOLE).project(camera);
    edge.set(...HOLE).addScaledVector(camera.up, HOLE_RADIUS).project(camera);
    r.setHole(origin.x * 0.5 + 0.5, origin.y * 0.5 + 0.5, Math.abs(edge.y - origin.y) * 0.5, lens, hyper);
    gl.render(r.scene, r.camera);
  }, 1);

  return null;
}

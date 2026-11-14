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
import { portalAmounts, portalState } from "@/lib/portal";
import { useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { nodePosition } from "@/lib/world";
import noiseLib from "@/shaders/lib/noise.glsl";
import fragmentShader from "@/shaders/portal.frag.glsl";
import vertexShader from "@/shaders/quad.vert.glsl";

const size = new Vector2();
const origin = new Vector3();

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
    },
  });
  readonly quad = new Mesh(new PlaneGeometry(2, 2), this.material);
  readonly scene = new Scene();
  readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  update(originX: number, originY: number, aspect: number, warp: number, dim: number, delta: number) {
    const u = this.material.uniforms;
    u.uOrigin.value.set(originX, originY);
    u.uAspect.value = aspect;
    u.uWarp.value = warp;
    u.uDim.value = dim;
    u.uTime.value += delta;
  }

  dispose() {
    this.target.dispose();
    this.material.dispose();
    this.quad.geometry.dispose();
  }
}

/**
 * Takes over rendering (priority 1). While the portal is closed it draws the
 * scene straight to the screen, at no extra cost. During a transition, and
 * while a project page is open, it draws the scene to a texture and then a
 * full-screen pass that warps and dims it.
 */
export function PortalPass() {
  const resources = useDisposable(() => new PortalResources());
  // Held in a memo so the frame callback reads it through a stable wrapper.
  const pass = useMemo(() => ({ current: resources }), [resources]);

  useFrame((state, delta) => {
    const { gl, scene, camera } = state;
    const t = portalState.t;
    if (t <= 0.0005) {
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
    r.update(origin.x * 0.5 + 0.5, origin.y * 0.5 + 0.5, size.x / size.y, useApp.getState().reducedMotion ? 0 : warp, dim, delta);
    gl.render(r.scene, r.camera);
  }, 1);

  return null;
}

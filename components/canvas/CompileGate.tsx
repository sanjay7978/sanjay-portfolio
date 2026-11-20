"use client";

import { useEffect } from "react";
import { useThree, type RootState } from "@react-three/fiber";
import { HalfFloatType, type Material, type Texture, WebGLRenderTarget } from "three";
import { onPrewarmRequest } from "@/lib/prewarm";
import { useApp } from "@/lib/store";

const TEXTURE_SLOTS = ["map", "normalMap", "aoMap", "roughnessMap", "metalnessMap", "emissiveMap", "alphaMap"];

type Renderer = RootState["gl"];

/** Sends every texture in the scene to the GPU now, rather than on the frame it first appears. */
function uploadTextures(gl: Renderer, scene: RootState["scene"]) {
  const textures = new Set<Texture>();
  const add = (value: unknown) => {
    const texture = value as Texture | null;
    if (texture?.isTexture && !texture.isRenderTargetTexture && texture.version > 0 && texture.image)
      textures.add(texture);
  };
  scene.traverse((object) => {
    const material = (object as { material?: Material | Material[] }).material;
    if (!material) return;
    for (const m of Array.isArray(material) ? material : [material]) {
      const record = m as unknown as Record<string, unknown>;
      for (const slot of TEXTURE_SLOTS) add(record[slot]);
      const uniforms = (m as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (uniforms) for (const uniform of Object.values(uniforms)) add(uniform.value);
    }
  });
  for (const texture of textures) gl.initTexture(texture);
}

/**
 * Compiles for the buffer the scene is really drawn into. Three.js builds a
 * different shader variant for an off-screen buffer (linear colour) than for
 * the screen (sRGB), so compiling for the wrong one is wasted work.
 */
function compileFor(gl: Renderer, scene: RootState["scene"], camera: RootState["camera"], offscreen: boolean) {
  const previous = gl.getRenderTarget();
  const stand = offscreen ? new WebGLRenderTarget(1, 1, { type: HalfFloatType }) : null;
  gl.setRenderTarget(stand);
  let done: Promise<unknown>;
  try {
    done = gl.compileAsync(scene, camera);
  } finally {
    gl.setRenderTarget(previous);
  }
  return done.catch(() => undefined).finally(() => stand?.dispose());
}

/**
 * Compiles every shader and uploads every texture before it is needed, and
 * reports to the loader when the first round is done. Without this, each
 * part of the world compiled the first time it came into view, freezing the
 * scroll for 80 to 400 ms each time.
 */
export function CompileGate() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const tier = useApp((s) => s.tier);

  useEffect(() => {
    let alive = true;
    let timer = 0;
    const run = () => {
      uploadTextures(gl, scene);
      // Mid and high draw the scene off-screen (ScreenPass). Low draws to the
      // screen, and off-screen only for the portal, the black hole and the jump.
      const jobs = [compileFor(gl, scene, camera, true)];
      if (tier === "low") jobs.push(compileFor(gl, scene, camera, false));
      return Promise.all(jobs);
    };
    void run().then(() => {
      if (alive) useApp.getState().markLoaded("compile");
    });
    const unsubscribe = onPrewarmRequest(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (alive) void run();
      }, 120);
    });
    return () => {
      alive = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [gl, scene, camera, tier]);

  return null;
}

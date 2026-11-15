import { Color, MeshStandardMaterial } from "three";
import { palette } from "@/lib/tokens";
import noiseLib from "@/shaders/lib/noise.glsl";
import type { Rock } from "./loadRock";

/** Per-frame setter stored on `material.userData.set`. */
export type EmberSet = (time: number, heat: number, dissolve: number) => void;

/**
 * The orb's solid core: scanned rock, lit like any other surface, with
 * molten veins that glow hotter in the crevices. It can burn away through
 * a noise threshold, leaving a bright edge where it is being consumed.
 */
export function makeEmberMaterial(rock: Rock): MeshStandardMaterial {
  const uniforms = {
    uTime: { value: 0 },
    uHeat: { value: 0 },
    uDissolve: { value: 0 },
    uEmber: { value: new Color(palette.accent) },
    uGlow: { value: new Color(palette.glow) },
  };
  const material = new MeshStandardMaterial({
    map: rock.map,
    normalMap: rock.normalMap,
    aoMap: rock.armMap,
    roughnessMap: rock.armMap,
    color: new Color(0.34, 0.34, 0.36),
    roughness: 1,
    metalness: 0,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
${noiseLib}
varying vec3 vObj;
uniform float uTime;
uniform float uHeat;
uniform float uDissolve;
uniform vec3 uEmber;
uniform vec3 uGlow;`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
float burnField = snoise(vObj * 1.7) * 0.5 + 0.5;
float burnLine = uDissolve * 1.2 - 0.1;
if (burnField < burnLine) discard;
float burnEdge = (1.0 - smoothstep(0.0, 0.035, burnField - burnLine)) * step(0.001, uDissolve) * 0.55;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
float veinField = snoise(vObj * 3.1 + vec3(0.0, uTime * 0.02, 0.0));
float ridge = 1.0 - abs(veinField);
// Only some regions are cracked open; the rest stays cold rock.
float region = smoothstep(-0.15, 0.45, snoise(vObj * 1.2 + 7.0)) * (0.6 + 0.4 * snoise(vObj * 8.0));
float crevice = 1.0 - texture2D(aoMap, vAoMapUv).r;
float breath = 0.8 + 0.2 * sin(uTime * 1.2 + veinField * 6.0);
// A hot line with a dimmer halo of heated rock around it.
float line = smoothstep(0.965, 0.997, ridge);
float halo = smoothstep(0.82, 0.99, ridge) * 0.16;
float heat = max((line + halo) * region * (0.6 + 1.8 * crevice) * breath, 0.0) * uHeat + burnEdge;
// Above 1.0 on purpose: the veins are one of the few things that bloom.
totalEmissiveRadiance += mix(uEmber, uGlow, clamp(heat * 0.35, 0.0, 1.0)) * heat * 2.6;`,
      );
  };
  material.customProgramCacheKey = () => "ember-core";
  // Reached through the mesh each frame, so React never sees a mutation.
  material.userData.set = (time: number, heat: number, dissolve: number) => {
    uniforms.uTime.value = time;
    uniforms.uHeat.value = heat;
    uniforms.uDissolve.value = dissolve;
  };
  return material;
}

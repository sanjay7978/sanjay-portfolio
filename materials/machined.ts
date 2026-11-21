import { Color, MeshStandardMaterial, ShaderMaterial, type Texture } from "three";
import { palette } from "@/lib/tokens";
import noiseLib from "@/shaders/lib/noise.glsl";
import moltenFragment from "@/shaders/molten.frag.glsl";
import moltenVertex from "@/shaders/molten.vert.glsl";

/** Per-frame setters, stored on `material.userData.set` so React state is never mutated. */
export type PlateSet = (seamHeat: number) => void;
export type MoltenSet = (time: number, heat: number) => void;

/**
 * Dark machined gunmetal for the core's plates. Its look comes from what it
 * reflects and from the occlusion baked in Blender; its side walls glow where
 * the core's light leaks through the seams.
 */
export function makePlateMaterial(ao: Texture): MeshStandardMaterial {
  const uniforms = {
    uSeamHeat: { value: 0 },
    uEmber: { value: new Color(palette.accent) },
    uGlow: { value: new Color(palette.glow) },
  };
  const material = new MeshStandardMaterial({
    color: new Color(0.11, 0.115, 0.125),
    metalness: 1,
    roughness: 0.36,
    aoMap: ao,
    envMapIntensity: 0.85,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float seam;\nvarying float vSeam;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSeam = seam;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uSeamHeat;\nuniform vec3 uEmber;\nuniform vec3 uGlow;\nvarying float vSeam;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
// Light from the molten centre leaking through the seams; above 1.0, so it blooms.
totalEmissiveRadiance += mix(uEmber, uGlow, 0.35) * vSeam * uSeamHeat * 2.4;`,
      );
  };
  material.customProgramCacheKey = () => "machined-plate";
  const set: PlateSet = (seamHeat) => {
    uniforms.uSeamHeat.value = seamHeat;
  };
  material.userData.set = set;
  return material;
}

/** The molten centre: flowing ember heat. */
export function makeMoltenMaterial(): ShaderMaterial {
  const material = new ShaderMaterial({
    vertexShader: moltenVertex,
    fragmentShader: `${noiseLib}\n${moltenFragment}`,
    uniforms: {
      uTime: { value: 0 },
      uHeat: { value: 0 },
      uEmber: { value: new Color(palette.accent) },
      uGlow: { value: new Color(palette.glow) },
    },
  });
  const set: MoltenSet = (time, heat) => {
    material.uniforms.uTime.value = time;
    material.uniforms.uHeat.value = heat;
  };
  material.userData.set = set;
  return material;
}

import { AdditiveBlending, Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import { palette } from "@/lib/tokens";

/** Dark machined metal. Its look comes from what it reflects. */
export const makeSteel = (roughness = 0.32) =>
  new MeshStandardMaterial({
    color: new Color(0.3, 0.31, 0.34),
    metalness: 1,
    roughness,
  });

/** Matte ceramic, for parts that should catch light softly. */
export const makeCeramic = () =>
  new MeshStandardMaterial({
    color: new Color(palette.text).multiplyScalar(0.5),
    metalness: 0,
    roughness: 0.55,
  });

/**
 * Glass without a refraction pass. The body is black and drawn additively,
 * so it contributes nothing but its reflections: clear where it reflects
 * the dark, bright where it catches a light.
 */
export const makeGlass = (strength = 1) =>
  new MeshPhysicalMaterial({
    color: new Color(0, 0, 0),
    metalness: 0,
    roughness: 0.05,
    ior: 1.7,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 3.2 * strength,
    transparent: true,
    blending: AdditiveBlending,
    side: DoubleSide,
    depthWrite: false,
    flatShading: true,
  });

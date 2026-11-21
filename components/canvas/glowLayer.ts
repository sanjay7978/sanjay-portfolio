import { AdditiveBlending, type Material, type Object3D } from "three";
import { GLOW_LAYER } from "@/lib/world";

/** Camera layer masks for the screen pass's two drawings of the world. */
export const LAYERS = {
  solid: 1,
  glow: 1 << GLOW_LAYER,
  all: 1 | (1 << GLOW_LAYER),
} as const;

const additive = (material: Material) => material.blending === AdditiveBlending;

/**
 * Moves everything drawn with additive blending (particles, node light, the
 * disk, glass, dust) onto the glow layer, and back if it stops being
 * additive. Sorted by material rather than tagged by hand, so a new glowing
 * thing joins the glow pass without being told. Other layers (the black
 * hole's front layer) are left as they are.
 */
export function sortGlow(root: Object3D) {
  root.traverse((object) => {
    const material = (object as { material?: Material | Material[] }).material;
    if (!material) return;
    const glow = Array.isArray(material) ? material.length > 0 && material.every(additive) : additive(material);
    if (glow === object.layers.isEnabled(GLOW_LAYER)) return;
    if (glow) {
      object.layers.disable(0);
      object.layers.enable(GLOW_LAYER);
    } else {
      object.layers.enable(0);
      object.layers.disable(GLOW_LAYER);
    }
  });
}

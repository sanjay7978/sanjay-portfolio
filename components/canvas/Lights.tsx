"use client";

import type { Light } from "three";
import { palette } from "@/lib/tokens";
import { FRONT_LAYER, GLOW_LAYER, HOLE, ORB } from "@/lib/world";

/**
 * Every light is also on the glow layer and on the layer of the black hole's
 * second pass, so every pass sees the same set of lights and no lit material
 * has to switch shaders.
 */
const onEveryLayer = (light: Light | null) => {
  light?.layers.enable(FRONT_LAYER);
  light?.layers.enable(GLOW_LAYER);
};

/**
 * Light for the solid things in the world. One hard key, as in open space,
 * and a faint cool fill so shadowed faces keep their shape. Intensities stay
 * low enough that lit rock never crosses the bloom threshold.
 *
 * The set of lights never changes while the page runs: three.js compiles a
 * shader per light count, so a light appearing mid-scroll (as the disk's
 * light used to, with the black hole) recompiled every lit material at once.
 */
export function Lights() {
  return (
    <>
      <directionalLight ref={onEveryLayer} position={[7, 5, 3.5]} intensity={8} color={palette.glow} />
      {/* A weak cool light from behind, so rocks seen on their shadow side keep an edge. */}
      <directionalLight ref={onEveryLayer} position={[-6, 2, -8]} intensity={2.2} color={palette.muted} />
      <hemisphereLight ref={onEveryLayer} args={[palette.muted, palette.base, 0.55]} />
      {/* The machined core's molten centre, lighting the inside of its plates as they part. It reaches 3.2 units. */}
      <pointLight ref={onEveryLayer} position={ORB} color={palette.accent} intensity={3} distance={3.2} decay={2} />
      {/* The accretion disk's light on the rocks orbiting it. It reaches 16 units, so nothing else is lit by it. */}
      <pointLight ref={onEveryLayer} position={HOLE} color={palette.accent} intensity={26} distance={16} decay={1.6} />
    </>
  );
}

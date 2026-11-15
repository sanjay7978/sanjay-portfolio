"use client";

import { palette } from "@/lib/tokens";

/**
 * Light for the solid things in the world. One hard key, as in open space,
 * and a faint cool fill so shadowed faces keep their shape. Intensities stay
 * low enough that lit rock never crosses the bloom threshold.
 */
export function Lights() {
  return (
    <>
      <directionalLight position={[7, 5, 3.5]} intensity={8} color={palette.glow} />
      <hemisphereLight args={[palette.muted, palette.base, 0.55]} />
    </>
  );
}

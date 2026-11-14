import { AdditiveBlending, Color, type IUniform } from "three";
import { palette } from "@/lib/tokens";

type Uniforms = Record<string, IUniform>;

/**
 * Uniforms every project node shares. NodeShell writes uTime, uActive and
 * uPx each frame for whichever node is on screen, so node components never
 * mutate their own materials.
 */
export function nodeUniforms(extra: Uniforms = {}): Uniforms {
  return {
    uTime: { value: 0 },
    uActive: { value: 0 },
    uPx: { value: 1 },
    uColor: { value: new Color(palette.text) },
    uAccent: { value: new Color(palette.accent) },
    uGlow: { value: new Color(palette.glow) },
    uNavy: { value: new Color(palette.navy) },
    ...extra,
  };
}

/** Lines and points that add light rather than cover what is behind them. */
export const additive = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
} as const;

/** Zeroed positions for point clouds whose shader computes every position. */
export function seedAttributes(count: number) {
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) seeds[i] = (i + 0.5) / count;
  return { positions: new Float32Array(count * 3), seeds };
}

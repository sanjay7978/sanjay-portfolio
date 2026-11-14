import { getGPUTier } from "detect-gpu";
import type { Tier } from "./store";

/** Device-pixel-ratio cap per tier (docs/PLAN.md §8). */
export const DPR_CAP: Record<Tier, number> = { high: 2, mid: 1.5, low: 1 };

/** Loader particle count per tier. The GPGPU field replaces this in M2. */
export const LOADER_PARTICLES: Record<Tier, number> = { high: 16000, mid: 12000, low: 6000 };

export const lowerTier = (tier: Tier): Tier => (tier === "high" ? "mid" : "low");

/** Benchmarks are self-hosted in /public/benchmarks: no third-party request. */
export async function detectTier(): Promise<Tier> {
  try {
    const result = await getGPUTier({ benchmarksURL: "/benchmarks" });
    if (result.isMobile) return "low";
    if (result.tier >= 3) return "high";
    if (result.tier === 2) return "mid";
    return "low";
  } catch {
    return "mid";
  }
}

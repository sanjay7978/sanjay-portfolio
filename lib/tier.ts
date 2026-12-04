import { getGPUTier } from "detect-gpu";
import type { Tier } from "./store";

/** Device-pixel-ratio cap per tier (docs/PLAN.md §8). */
export const DPR_CAP: Record<Tier, number> = { high: 2, mid: 1.5, low: 1 };

/** Side of the square simulation texture: 320² ≈ 102k particles, 256² ≈ 65k, 128² ≈ 16k. */
export const PARTICLE_TEXTURE: Record<Tier, number> = { high: 320, mid: 256, low: 128 };

export const lowerTier = (tier: Tier): Tier => (tier === "high" ? "mid" : "low");

/** Benchmarks are self-hosted in /public/benchmarks: no third-party request. */
export async function detectTier(): Promise<Tier> {
  // ?tier=low|mid|high forces a tier, for testing the scaled-down paths.
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "low" || forced === "mid" || forced === "high") return forced;
  try {
    const result = await getGPUTier({ benchmarksURL: "/benchmarks" });
    if (result.isMobile) return "low";
    // The GPU's name is hidden or unknown (Brave's fingerprinting protection
    // reports it as "Brave"), so its score is a guess, not a measurement.
    // Start at full quality on a desktop; the slow-frame guard (FrameProbe)
    // steps down within seconds on a machine that cannot keep up.
    if (result.type === "FALLBACK") return "high";
    if (result.tier >= 3) return "high";
    if (result.tier === 2) return "mid";
    return "low";
  } catch {
    return "mid";
  }
}

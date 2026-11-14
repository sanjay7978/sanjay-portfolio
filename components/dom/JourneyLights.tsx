"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { journeyState, useApp } from "@/lib/store";

/**
 * Lights each milestone in the HTML list as the beam passes its marker in
 * the scene, so the text and the light tell the same story.
 */
export function JourneyLights() {
  const mode = useApp((s) => s.mode);
  const active = useApp((s) => s.activeScene === "journey");
  const reducedMotion = useApp((s) => s.reducedMotion);

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".milestones li"));
    if (mode !== "universe" || reducedMotion) {
      for (const item of items) item.toggleAttribute("data-lit", true);
      return;
    }
    if (!active) return;
    const tick = () => {
      items.forEach((item, i) => {
        const lit = journeyState.head >= (i + 0.5) / items.length;
        if (lit !== item.hasAttribute("data-lit")) item.toggleAttribute("data-lit", lit);
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [mode, active, reducedMotion]);

  return null;
}

"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { dampFactor, headline } from "@/lib/motion";
import { pointerState, useApp } from "@/lib/store";

interface Letter {
  el: HTMLElement;
  x: number;
  y: number;
  weight: number;
  written: number;
}

/**
 * Letters of the hero headline thin out where the cursor is, using the
 * variable font's weight axis. Real text, no canvas copy of it.
 */
export function HeadlineKinetics() {
  const mode = useApp((s) => s.mode);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const scene = useApp((s) => s.activeScene);
  const enabled = mode === "universe" && !reducedMotion && scene === "hero";

  useEffect(() => {
    if (!enabled) return;
    const letters: Letter[] = Array.from(document.querySelectorAll<HTMLElement>("[data-letter]")).map((el) => ({
      el,
      x: 0,
      y: 0,
      weight: headline.weight,
      written: headline.weight,
    }));
    if (letters.length === 0) return;

    // Positions are measured with every letter at rest, so the effect never
    // chases its own layout changes.
    const measure = () => {
      for (const l of letters) l.el.style.fontVariationSettings = "";
      for (const l of letters) {
        const rect = l.el.getBoundingClientRect();
        l.x = rect.left + rect.width / 2;
        l.y = rect.top + rect.height / 2;
        l.written = headline.weight;
      }
    };
    measure();

    const tick = (_time: number, deltaMs: number) => {
      const k = dampFactor(headline.follow, Math.min(deltaMs / 1000, 1 / 30));
      const on = pointerState.active && pointerState.fine;
      for (const l of letters) {
        const distance = Math.hypot(l.x - pointerState.px, l.y - pointerState.py);
        const near = on ? Math.max(0, 1 - distance / headline.radius) : 0;
        const target = headline.weight - (headline.weight - headline.minWeight) * near * near;
        l.weight += (target - l.weight) * k;
        const rounded = Math.round(l.weight / 4) * 4;
        if (rounded === l.written) continue;
        l.written = rounded;
        l.el.style.fontVariationSettings = `"wght" ${rounded}`;
      }
    };

    gsap.ticker.add(tick);
    window.addEventListener("resize", measure);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", measure);
      for (const l of letters) l.el.style.fontVariationSettings = "";
    };
  }, [enabled]);

  return null;
}

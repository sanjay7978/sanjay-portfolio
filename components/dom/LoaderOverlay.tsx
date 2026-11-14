"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { loader as timing } from "@/lib/motion";
import { LOAD_WEIGHTS, loaderState, useApp, type LoadPart } from "@/lib/store";

const PARTS = Object.keys(LOAD_WEIGHTS) as LoadPart[];

/**
 * The 0-100 counter. It follows real progress (fonts, the 3D chunk, shader
 * compilation), never runs ahead of it, and gives up waiting after the cap.
 * Any click or key press skips.
 */
export function LoaderOverlay() {
  const mode = useApp((s) => s.mode);
  const done = useApp((s) => s.loader.done);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (mode !== "universe" || done) return;
    const started = performance.now();
    let held = 0;

    const finish = () => {
      loaderState.display = 1;
      delete document.documentElement.dataset.loading;
      useApp.getState().finishLoader();
    };

    document.fonts.ready.then(() => useApp.getState().markLoaded("fonts"));

    const tick = (_time: number, deltaMs: number) => {
      const dt = deltaMs / 1000;
      const state = useApp.getState().loader;
      const elapsed = (performance.now() - started) / 1000;
      const real = PARTS.reduce((sum, part) => sum + (state[part] ? LOAD_WEIGHTS[part] : 0), 0);
      const target = elapsed >= timing.cap ? 1 : real;
      loaderState.display = Math.min(target, loaderState.display + dt / timing.minFill);
      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(loaderState.display * 100)).padStart(3, "0");
      }
      if (loaderState.display >= 1) {
        held += dt;
        if (held >= timing.hold) finish();
      }
    };

    gsap.ticker.add(tick);
    window.addEventListener("pointerdown", finish);
    window.addEventListener("keydown", finish);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, [mode, done]);

  return (
    <div className="loader uni-only" aria-hidden="true">
      <p className="label loader-counter">
        <span ref={counterRef}>000</span>
      </p>
    </div>
  );
}

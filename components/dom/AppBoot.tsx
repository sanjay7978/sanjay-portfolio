"use client";

import { useEffect } from "react";
import { readMode } from "@/lib/mode";
import { startPointer } from "@/lib/pointer";
import { setScrollLocked, startScroll } from "@/lib/scroll";
import { useApp } from "@/lib/store";

/** Syncs the store with the browser (mode, motion preference) and runs scroll. */
export function AppBoot() {
  const mode = useApp((s) => s.mode);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const loaded = useApp((s) => s.loader.done);

  useEffect(() => {
    const app = useApp.getState();
    app.setMode(readMode());
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    app.setReducedMotion(query.matches);
    const onChange = () => useApp.getState().setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => startPointer(), []);

  useEffect(() => {
    if (mode !== "universe") return;
    return startScroll(reducedMotion);
  }, [mode, reducedMotion]);

  useEffect(() => {
    if (mode === "universe") setScrollLocked(!loaded);
  }, [mode, reducedMotion, loaded]);

  return null;
}

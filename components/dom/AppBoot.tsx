"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { readMode } from "@/lib/mode";
import { startPointer, startTilt } from "@/lib/pointer";
import { portalState, projectIndex, projectProgress } from "@/lib/portal";
import { restoreScroll, setScrollLocked, startScroll } from "@/lib/scroll";
import { scrollState, useApp } from "@/lib/store";
import { slugFromPath } from "./PortalController";

/** Syncs the store with the browser (mode, motion preference) and runs scroll. */
export function AppBoot() {
  const mode = useApp((s) => s.mode);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const loaded = useApp((s) => s.loader.done);
  const portal = useApp((s) => s.portal);
  const slug = slugFromPath(usePathname());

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

  // Tilt parallax only matters where there is a 3D view to tilt.
  useEffect(() => {
    if (mode === "universe" && !reducedMotion) return startTilt();
  }, [mode, reducedMotion]);

  useEffect(() => {
    if (mode !== "universe") return;
    if (slug) {
      // A project page: the world holds still at that project's node while
      // the page scrolls on top of it. No loader on a direct visit.
      const index = projectIndex(slug);
      delete document.documentElement.dataset.loading;
      const app = useApp.getState();
      app.finishLoader();
      app.setActiveScene("projects");
      scrollState.progress = portalState.returnTo ?? projectProgress(Math.max(0, index));
      return;
    }
    const stop = startScroll(reducedMotion);
    if (portalState.returnTo !== null) {
      restoreScroll(portalState.returnTo);
      portalState.returnTo = null;
    }
    return stop;
  }, [mode, reducedMotion, slug]);

  useEffect(() => {
    if (mode === "universe") setScrollLocked(!loaded || portal === "opening" || portal === "closing");
  }, [mode, reducedMotion, loaded, portal, slug]);

  return null;
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { projects } from "@/data/content";
import { hyperspaceJump } from "@/lib/effects";
import { dur, enter } from "@/lib/motion";
import { portalState } from "@/lib/portal";
import { projectRange } from "@/lib/ranges";
import { scrollState, useApp, type PortalPhase } from "@/lib/store";

type AudioModule = typeof import("@/lib/audio");

const INTERACTIVE = "a, button";
const KONAMI = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a";
const WORD = "s a n j a y";
const MEMORY = 12;

/** Which project's stretch of the scroll the visitor is in, or -1. */
function projectAt(progress: number) {
  for (let i = 0; i < projects.length; i++) {
    const { start, end } = projectRange(i, projects.length);
    if (progress >= start && progress < end) return i;
  }
  return -1;
}

/**
 * Drives the sound: the bed follows the scene and the scroll's speed, each
 * monument is heard from its side as it arrives, the fly-in has its own
 * shape, and the interface makes small sounds. The sound code itself is
 * loaded only when the visitor turns sound on.
 */
export function SoundController() {
  const on = useApp((s) => s.sound);
  const portal = useApp((s) => s.portal);
  const hyperspace = useApp((s) => s.hyperspace);
  const sound = useRef<AudioModule | null>(null);
  const lastPortal = useRef<PortalPhase>("idle");

  // ?debug: the sound module on window, for offline listening tests.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("debug")) return;
    void import("@/lib/audio").then((loaded) => {
      (window as unknown as { __sound?: AudioModule }).__sound = loaded;
    });
  }, []);

  useEffect(() => {
    if (!on) {
      sound.current?.setSoundEnabled(false);
      return;
    }
    let alive = true;
    let last = scrollState.progress;
    let node = projectAt(last);
    const tick = (_time: number, deltaMs: number) => {
      const audio = sound.current;
      if (!audio) return;
      const progress = scrollState.progress;
      const speed = Math.abs(progress - last) / Math.max(0.001, deltaMs / 1000);
      last = progress;
      audio.updateBed(useApp.getState().activeScene, speed * 4, portalState.t);
      // A monument arriving is heard from its side: nodes alternate right and left (lib/world.ts).
      const here = projectAt(progress);
      if (here !== node && here >= 0 && portalState.t === 0) audio.sfx.node(here, here % 2 === 0 ? 0.5 : -0.5);
      node = here;
    };
    let lastHover: Element | null = null;
    const onOver = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest(INTERACTIVE) ?? null;
      if (target && target !== lastHover) sound.current?.sfx.hover();
      lastHover = target;
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest(INTERACTIVE)) sound.current?.sfx.click();
    };
    void import("@/lib/audio").then((loaded) => {
      if (!alive) return;
      sound.current = loaded;
      loaded.setSoundEnabled(true);
    });
    gsap.ticker.add(tick);
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      alive = false;
      gsap.ticker.remove(tick);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, [on]);

  // The fly-in: a rise over the whole flight, a soft close when the camera stops.
  useEffect(() => {
    const from = lastPortal.current;
    lastPortal.current = portal;
    const sfx = on ? sound.current?.sfx : undefined;
    if (!sfx) return;
    const seconds = useApp.getState().reducedMotion ? dur.ui : enter.duration;
    if (portal === "opening" || portal === "closing") sfx.fly(portal === "opening", seconds);
    if ((portal === "open" && from === "opening") || (portal === "idle" && from === "closing")) {
      sfx.settle(portal === "open");
    }
  }, [on, portal]);

  useEffect(() => {
    if (on && hyperspace) sound.current?.sfx.jump();
  }, [on, hyperspace]);

  return null;
}

/** Typing "sanjay", or the Konami code, triggers a hyperspace jump. */
export function EasterEgg() {
  useEffect(() => {
    const keys: string[] = [];
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      keys.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
      if (keys.length > MEMORY) keys.shift();
      const typed = keys.join(" ");
      // Once the Konami code is clearly under way, its arrows stop scrolling.
      const arrows = /(ArrowUp ArrowUp ArrowDown)( Arrow\w+)*$/.test(typed);
      if (arrows && event.key.startsWith("Arrow")) event.preventDefault();
      if (typed.endsWith(WORD) || typed.endsWith(KONAMI)) {
        keys.length = 0;
        hyperspaceJump();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}

"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { setSoundEnabled, sfx, updateDrone } from "@/lib/audio";
import { hyperspaceJump, lensAmount } from "@/lib/effects";
import { scrollState, useApp } from "@/lib/store";

const INTERACTIVE = "a, button";
const KONAMI = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a";
const WORD = "s a n j a y";
const MEMORY = 12;

/** Drives the sound: the drone follows the scroll, the UI makes small sounds. */
export function SoundController() {
  const on = useApp((s) => s.sound);
  const portal = useApp((s) => s.portal);
  const hyperspace = useApp((s) => s.hyperspace);

  useEffect(() => {
    setSoundEnabled(on);
    if (!on) return;
    let last = scrollState.progress;
    const tick = (_time: number, deltaMs: number) => {
      const progress = scrollState.progress;
      const speed = Math.abs(progress - last) / Math.max(0.001, deltaMs / 1000);
      last = progress;
      updateDrone(speed * 4, lensAmount(progress));
    };
    let lastHover: Element | null = null;
    const onOver = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest(INTERACTIVE) ?? null;
      if (target && target !== lastHover) sfx.hover();
      lastHover = target;
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest(INTERACTIVE)) sfx.click();
    };
    gsap.ticker.add(tick);
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      gsap.ticker.remove(tick);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, [on]);

  useEffect(() => {
    if (on && (portal === "opening" || portal === "closing")) sfx.portal(portal === "opening");
  }, [on, portal]);

  useEffect(() => {
    if (on && hyperspace) sfx.jump();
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

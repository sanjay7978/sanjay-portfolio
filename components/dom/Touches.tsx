"use client";

import { useEffect } from "react";
import { ui } from "@/data/content";
import { useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";

const FRAMES = 8;
const FRAME_MS = 260;

/** The favicon, with the core at a given radius. Matches app/icon.svg. */
const iconFrame = (core: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${palette.base}"/><circle cx="16" cy="16" r="9" fill="none" stroke="${palette.text}" stroke-width="1.5"/><circle cx="16" cy="16" r="${core.toFixed(2)}" fill="${palette.accent}"/></svg>`,
  )}`;

let greeted = false;

/**
 * Small signs of life in the browser tab: the favicon's core breathes, the
 * title changes while the visitor is away, and the console says hello.
 */
export function TabPresence() {
  const reducedMotion = useApp((s) => s.reducedMotion);

  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.log(
      `%c${ui.consoleGreeting.title}%c\n${ui.consoleGreeting.body}`,
      `color:${palette.accent};font:600 14px monospace;letter-spacing:0.12em`,
      `color:${palette.muted};font:12px monospace`,
    );
  }, []);

  useEffect(() => {
    let title: string | null = null;
    const onChange = () => {
      if (document.hidden) {
        title = document.title;
        document.title = ui.awayTitle;
      } else if (title !== null) {
        document.title = title;
        title = null;
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) return;
    const original = link.href;
    const frames = Array.from({ length: FRAMES }, (_, i) =>
      iconFrame(3 + 1.6 * Math.sin((i / FRAMES) * Math.PI * 2)),
    );
    let frame = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      frame = (frame + 1) % FRAMES;
      link.href = frames[frame];
    }, FRAME_MS);
    return () => {
      window.clearInterval(id);
      link.href = original;
    };
  }, [reducedMotion]);

  return null;
}

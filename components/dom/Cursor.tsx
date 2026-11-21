"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ui } from "@/data/content";
import { spring } from "@/lib/motion";
import { pointerState, useApp } from "@/lib/store";

// Not "[data-cursor]": <html> carries that attribute while the cursor is
// shown, so every element would match through closest().
const INTERACTIVE = "a, button, [data-cursor-target]";

/**
 * Custom cursor for mouse users in universe mode: a dot that sits exactly
 * on the pointer and a ring that follows on a spring. States: default and
 * link; "ENTER" over a project node; "DRAG" over the hero core, closing in
 * while it is held; and a thin caret over a project page's text.
 */
export function Cursor() {
  const mode = useApp((s) => s.mode);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const enabled = mode === "universe" && !reducedMotion;
  const overProject = useApp((s) => s.hoveredProject !== null);
  const hint = useApp((s) => s.cursorHint);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-cursor-enter", enabled && overProject);
    root.toggleAttribute("data-cursor-drag", enabled && hint === "drag");
    root.toggleAttribute("data-cursor-dragging", enabled && hint === "dragging");
  }, [enabled, overProject, hint]);

  useEffect(() => {
    if (!enabled || !window.matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    const body = { x: pointerState.px, y: pointerState.py, vx: 0, vy: 0 };
    let shown = false;

    const tick = (_time: number, deltaMs: number) => {
      if (!dot.current || !ring.current) return;
      const visible = pointerState.active && pointerState.fine;
      if (visible !== shown) {
        shown = visible;
        root.toggleAttribute("data-cursor", visible);
        if (visible) {
          body.x = pointerState.px;
          body.y = pointerState.py;
        }
      }
      if (!visible) return;
      // Damped spring toward the pointer (semi-implicit Euler).
      const dt = Math.min(deltaMs / 1000, 1 / 30);
      body.vx += (-spring.stiffness * (body.x - pointerState.px) - spring.damping * body.vx) * dt;
      body.vy += (-spring.stiffness * (body.y - pointerState.py) - spring.damping * body.vy) * dt;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      dot.current.style.transform = `translate3d(${pointerState.px}px, ${pointerState.py}px, 0)`;
      ring.current.style.transform = `translate3d(${body.x}px, ${body.y}px, 0)`;
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const link = Boolean(target?.closest(INTERACTIVE));
      root.toggleAttribute("data-cursor-link", link);
      root.toggleAttribute("data-cursor-read", !link && Boolean(target?.closest("[data-read]")));
    };

    gsap.ticker.add(tick);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      gsap.ticker.remove(tick);
      document.removeEventListener("pointerover", onOver);
      root.removeAttribute("data-cursor");
      root.removeAttribute("data-cursor-link");
      root.removeAttribute("data-cursor-read");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="cursor" aria-hidden="true">
      <div ref={ring} className="cursor-ring">
        <span />
        <em className="label cursor-label">{hint ? ui.cursor.drag : ui.project.enter}</em>
      </div>
      <div ref={dot} className="cursor-dot">
        <span />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ui } from "@/data/content";
import { magnet, spring } from "@/lib/motion";
import { orbitState, pointerState, useApp } from "@/lib/store";

/**
 * Pulls its content toward a nearby mouse, on the same spring as the cursor.
 * Mouse only; does nothing with reduced motion.
 */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useApp((s) => s.reducedMotion);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    const body = { x: 0, y: 0, vx: 0, vy: 0 };
    let centre = { x: 0, y: 0 };
    let measured = 0;

    const tick = (time: number, deltaMs: number) => {
      // Re-measure now and then: the element moves with layout and scroll.
      if (time - measured > 0.4) {
        measured = time;
        const rect = el.getBoundingClientRect();
        centre = { x: rect.left + rect.width / 2 - body.x, y: rect.top + rect.height / 2 - body.y };
      }
      const dx = pointerState.px - centre.x;
      const dy = pointerState.py - centre.y;
      const near = pointerState.fine && pointerState.active && Math.hypot(dx, dy) < magnet.radius;
      const tx = near ? dx * magnet.pull : 0;
      const ty = near ? dy * magnet.pull : 0;
      const dt = Math.min(deltaMs / 1000, 1 / 30);
      body.vx += (-spring.stiffness * (body.x - tx) - spring.damping * body.vx) * dt;
      body.vy += (-spring.stiffness * (body.y - ty) - spring.damping * body.vy) * dt;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      el.style.transform = `translate3d(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px, 0)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      el.style.transform = "";
    };
  }, [reducedMotion]);

  return (
    <span ref={ref} className="magnetic">
      {children}
    </span>
  );
}

/** Copies the email address; the label confirms with a drawn tick. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // clipboard blocked: the mailto link is still there
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button type="button" className="copy-email label" data-copied={copied || undefined} onClick={copy}>
      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
        <path d="M2.5 8.5l3.5 3.5 7.5-8" pathLength="1" />
      </svg>
      <span aria-live="polite">{copied ? ui.contactLabels.copied : ui.contactLabels.copy}</span>
    </button>
  );
}

/**
 * In universe mode the contact links circle the black hole. The scene
 * computes where each orbit slot is on screen; this moves the real links
 * there. Hovering or focusing a link holds the orbit still so it can be used.
 */
export function OrbitLinks() {
  const mode = useApp((s) => s.mode);
  const active = useApp((s) => s.activeScene === "contact");
  const on = mode === "universe" && active;

  useEffect(() => {
    const list = document.querySelector<HTMLElement>(".contact-links");
    if (!on || !list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const slots = orbitState.screen.length / 3;
    const step = Math.max(1, Math.floor(slots / items.length));
    list.toggleAttribute("data-orbit", true);

    // A link passing over the headline would be pale text on pale type, so
    // it goes out for that stretch, as if passing behind the words.
    let words: DOMRect[] = [];
    let measured = -1;
    const covered = (x: number, y: number) =>
      words.some((r) => x > r.left - 60 && x < r.right + 60 && y > r.top - 14 && y < r.bottom + 14);

    const tick = (time: number) => {
      if (time - measured > 0.5) {
        measured = time;
        words = Array.from(document.querySelectorAll(".contact-line"), (line) => line.getBoundingClientRect());
      }
      items.forEach((item, i) => {
        const s = (i * step) % slots;
        const hidden = covered(orbitState.screen[s * 3], orbitState.screen[s * 3 + 1]);
        const visible = hidden ? 0 : orbitState.screen[s * 3 + 2];
        item.style.opacity = String(visible);
        item.style.pointerEvents = hidden ? "none" : "";
        item.style.transform =
          `translate3d(${orbitState.screen[s * 3].toFixed(1)}px, ${orbitState.screen[s * 3 + 1].toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    };
    const hold = () => (orbitState.paused = true);
    const release = () => (orbitState.paused = false);
    gsap.ticker.add(tick);
    list.addEventListener("pointerenter", hold, true);
    list.addEventListener("pointerleave", release, true);
    list.addEventListener("focusin", hold);
    list.addEventListener("focusout", release);
    return () => {
      gsap.ticker.remove(tick);
      list.removeEventListener("pointerenter", hold, true);
      list.removeEventListener("pointerleave", release, true);
      list.removeEventListener("focusin", hold);
      list.removeEventListener("focusout", release);
      list.removeAttribute("data-orbit");
      orbitState.paused = false;
      for (const item of items) {
        item.style.opacity = "";
        item.style.transform = "";
      }
    };
  }, [on]);

  return null;
}

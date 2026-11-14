"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { projects, ui } from "@/data/content";
import { hudState, useApp } from "@/lib/store";
import { Slot } from "./Slot";

const WIDTH = 300;
const MARGIN = 16;
/** Keeps the card clear of the corner read-outs along the bottom edge. */
const BOTTOM_CLEARANCE = 72;

/**
 * Holographic card that appears beside a project node on hover. It repeats
 * what the section's own HTML already says, so it is hidden from assistive
 * technology and never the only place a fact lives.
 */
export function HudCard() {
  const slug = useApp((s) => s.hoveredProject);
  const mode = useApp((s) => s.mode);
  const ref = useRef<HTMLDivElement>(null);
  const index = projects.findIndex((p) => p.slug === slug);
  const project = index >= 0 ? projects[index] : null;
  const shown = mode === "universe" && project !== null;

  useEffect(() => {
    if (!shown) return;
    const place = () => {
      const el = ref.current;
      if (!el) return;
      const x = Math.min(window.innerWidth - WIDTH - MARGIN, Math.max(MARGIN, hudState.x - WIDTH / 2));
      const y = Math.min(window.innerHeight - el.offsetHeight - BOTTOM_CLEARANCE, hudState.y + 12);
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    };
    place();
    gsap.ticker.add(place);
    return () => gsap.ticker.remove(place);
  }, [shown, slug]);

  if (!shown || !project) return null;
  return (
    <div ref={ref} className="hud" aria-hidden="true">
      <div key={project.slug} className="hud-card">
        <span className="hud-corner hud-tl" />
        <span className="hud-corner hud-tr" />
        <span className="hud-corner hud-bl" />
        <span className="hud-corner hud-br" />
        <p className="label hud-id">
          {ui.hud.node}_{String(index + 1).padStart(2, "0")} {"// "}
          {project.slug}
        </p>
        <p className="hud-line">
          <Slot value={project.oneLiner} />
        </p>
        <p className="label hud-stack">{ui.hud.stack}</p>
        <ul className="tech">
          {project.tech.map((item, i) => (
            <li key={i} className="label">
              <Slot value={item} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

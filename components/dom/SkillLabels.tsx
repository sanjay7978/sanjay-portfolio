"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import gsap from "gsap";
import { declutter } from "@/lib/labelDeclutter";
import { graphNodes, graphState } from "@/lib/skills";
import { useApp } from "@/lib/store";

const CLICK_SLOP = 5;

/**
 * HTML labels that follow the graph's nodes. They are also the handles:
 * hover to light a skill, drag to pull it, click to select it. The skills
 * list in the section is the accessible equivalent, so these are hidden
 * from assistive technology.
 */
export function SkillLabels() {
  const mode = useApp((s) => s.mode);
  const active = useApp((s) => s.activeScene === "skills");
  const layer = useRef<HTMLDivElement>(null);
  const press = useRef({ x: 0, y: 0, moved: false });
  const shown = mode === "universe" && active;

  useEffect(() => {
    if (!shown) return;
    const tags = Array.from(layer.current?.children ?? []) as HTMLElement[];
    // Text box relative to the node: the tag's padding puts the text 16px right of it.
    const widths = tags.map((tag) => (tag.firstElementChild as HTMLElement).offsetWidth);
    const room = new Float32Array(tags.length).fill(1);
    const place = () => {
      const screen = graphState.screen;
      const boxes = tags.map((_, i) => ({ x: screen[i * 4] + 16, y: screen[i * 4 + 1] - 8, w: widths[i], h: 16 }));
      const priority = tags.map((_, i) =>
        screen[i * 4 + 2] < 0.05
          ? -1
          : screen[i * 4 + 3] + (i === graphState.hover || i === graphState.drag.index ? 10 : 0) - (graphNodes[i].hub ? 0.5 : 0),
      );
      declutter(boxes, priority, room);
      tags.forEach((tag, i) => {
        const visible = screen[i * 4 + 2];
        tag.style.opacity = String(visible * room[i] * (0.25 + 0.75 * screen[i * 4 + 3]));
        tag.style.transform = `translate3d(${screen[i * 4].toFixed(1)}px, ${screen[i * 4 + 1].toFixed(1)}px, 0)`;
        tag.style.pointerEvents = visible > 0.5 && room[i] > 0.5 ? "auto" : "none";
      });
    };
    gsap.ticker.add(place);
    return () => {
      gsap.ticker.remove(place);
      graphState.hover = -1;
      graphState.drag.index = -1;
      document.documentElement.removeAttribute("data-cursor-drag");
    };
  }, [shown]);

  if (!shown) return null;

  const grab = (flag: boolean) => document.documentElement.toggleAttribute("data-cursor-drag", flag);
  const handlers = (index: number) => ({
    onPointerEnter: () => {
      graphState.hover = index;
      grab(true);
    },
    onPointerLeave: () => {
      if (graphState.drag.index !== index) graphState.hover = -1;
      if (graphState.drag.index < 0) grab(false);
    },
    onPointerDown: (event: PointerEvent<HTMLSpanElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      press.current = { x: event.clientX, y: event.clientY, moved: false };
      graphState.drag.index = index;
      graphState.drag.x = event.clientX;
      graphState.drag.y = event.clientY;
    },
    onPointerMove: (event: PointerEvent<HTMLSpanElement>) => {
      if (graphState.drag.index !== index) return;
      graphState.drag.x = event.clientX;
      graphState.drag.y = event.clientY;
      const distance = Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y);
      if (distance > CLICK_SLOP) press.current.moved = true;
    },
    onPointerUp: () => {
      if (graphState.drag.index !== index) return;
      graphState.drag.index = -1;
      // A press that did not travel is a click: select (or clear) the skill.
      if (!press.current.moved && !graphNodes[index].hub) {
        const app = useApp.getState();
        app.setActiveSkill(app.activeSkill === graphNodes[index].id ? null : graphNodes[index].id);
      }
    },
    onPointerCancel: () => {
      graphState.drag.index = -1;
    },
  });

  return (
    <div ref={layer} className="skill-tags" aria-hidden="true">
      {graphNodes.map((node, i) => (
        <span key={node.id} className={node.hub ? "skill-tag skill-tag-hub" : "skill-tag"} {...handlers(i)}>
          <span>{node.label}</span>
        </span>
      ))}
    </div>
  );
}

import { create } from "zustand";
import type { SceneId } from "./ranges";

export type Mode = "universe" | "plain";
export type Tier = "high" | "mid" | "low";
export type LoadPart = "fonts" | "chunk" | "compile";
export type PortalPhase = "idle" | "opening" | "open" | "closing";

interface AppState {
  /** 'plain' is recruiter mode and the no-WebGL fallback. Server default. */
  mode: Mode;
  reducedMotion: boolean;
  tier: Tier;
  activeScene: SceneId;
  loader: Record<LoadPart, boolean> & { done: boolean };
  /** Slug of the project node under the mouse, if any. */
  hoveredProject: string | null;
  /** Portal transition state (see lib/portal.ts). */
  portal: PortalPhase;
  /** A node was clicked: the page layer should open the portal to this slug. */
  enterRequest: string | null;
  /** Id of the selected skill in the skills graph, if any. */
  activeSkill: string | null;
  /** True while the easter egg's hyperspace jump is playing. */
  hyperspace: boolean;
  /** True on the 404 page: the world holds still in the dark. */
  lost: boolean;
  /** Sound is off until the visitor turns it on. */
  sound: boolean;
  /** What the custom cursor offers besides links and project nodes: the hero core can be turned. */
  cursorHint: "drag" | "dragging" | null;
  setMode: (mode: Mode) => void;
  setReducedMotion: (value: boolean) => void;
  setTier: (tier: Tier) => void;
  setActiveScene: (scene: SceneId) => void;
  setHoveredProject: (slug: string | null) => void;
  setPortal: (portal: PortalPhase) => void;
  requestEnter: (slug: string | null) => void;
  setActiveSkill: (id: string | null) => void;
  setHyperspace: (on: boolean) => void;
  setLost: (on: boolean) => void;
  setSound: (on: boolean) => void;
  setCursorHint: (hint: "drag" | "dragging" | null) => void;
  markLoaded: (part: LoadPart) => void;
  finishLoader: () => void;
}

export const useApp = create<AppState>((set) => ({
  mode: "plain",
  reducedMotion: false,
  tier: "mid",
  activeScene: "hero",
  loader: { fonts: false, chunk: false, compile: false, done: false },
  hoveredProject: null,
  portal: "idle",
  enterRequest: null,
  activeSkill: null,
  hyperspace: false,
  lost: false,
  sound: false,
  cursorHint: null,
  setMode: (mode) => set({ mode }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setTier: (tier) => set({ tier }),
  setActiveScene: (activeScene) => set({ activeScene }),
  setHoveredProject: (hoveredProject) => set({ hoveredProject }),
  setPortal: (portal) => set({ portal }),
  requestEnter: (enterRequest) => set({ enterRequest }),
  setActiveSkill: (activeSkill) => set({ activeSkill }),
  setHyperspace: (hyperspace) => set({ hyperspace }),
  setLost: (lost) => set({ lost }),
  setSound: (sound) => set({ sound }),
  setCursorHint: (cursorHint) => set({ cursorHint }),
  markLoaded: (part) => set((s) => ({ loader: { ...s.loader, [part]: true } })),
  finishLoader: () => set((s) => ({ loader: { ...s.loader, done: true } })),
}));

/** Public GitHub events per day, oldest first (30 days); null until it arrives or if the fetch failed. */
export const pulseState = { days: null as number[] | null };

// Per-frame values live outside React so writing them never re-renders anything.
export const scrollState = { progress: 0 };
/** x/y are -1..1 (y up); px/py are CSS pixels. `fine` = mouse or trackpad. */
export const pointerState = {
  x: 0,
  y: 0,
  px: -100,
  py: -100,
  active: false,
  fine: false,
  /** Phone tilt, -1..1 on each axis; `tilt` is true once readings arrive. */
  tilt: false,
  tiltX: 0,
  tiltY: 0,
};
export const loaderState = { display: 0 };
/** Screen position (CSS px) just below the hovered project node. */
export const hudState = { x: 0, y: 0 };
/** How far the journey beam has travelled, 0..1. */
export const journeyState = { head: 0 };
/** Per orbiting contact link: x, y in CSS px and visibility 0..1. */
export const orbitState = { screen: new Float32Array(8 * 3), paused: false };

/** Weights of the real loading steps shown by the 0-100 counter. */
export const LOAD_WEIGHTS: Record<LoadPart, number> = { fonts: 0.3, chunk: 0.4, compile: 0.3 };

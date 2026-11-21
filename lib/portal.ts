import gsap from "gsap";
import { projects } from "@/data/content";
import { dur, ease, enter } from "./motion";
import { projectRange } from "./ranges";
import { scrollState, useApp } from "./store";

/**
 * Signature moment 2. `t` runs 0 (home) -> 1 (inside a project page).
 * The camera flies into the node (CameraRail) and stays inside it while the
 * page is open. The route changes at t = 0.5, under a brief liquid warp.
 */
export const portalState = {
  t: 0,
  /** Which node the portal opens on; the pass and the camera read this. */
  nodeIndex: 0,
  /** Scroll progress to return to on the home page. */
  returnTo: null as number | null,
};

let tween: gsap.core.Tween | null = null;

const root = () => document.documentElement;
const cover = (on: boolean) => root().toggleAttribute("data-portal-cover", on);

export const projectIndex = (slug: string) => projects.findIndex((p) => p.slug === slug);

/** Where a project sits in the scroll: the middle of its hold. */
export function projectProgress(index: number): number {
  const { start, end } = projectRange(index, projects.length);
  return (start + end) / 2;
}

function run(to: 0 | 1, from: number, onMidpoint: (() => void) | null, reduced: boolean) {
  tween?.kill();
  portalState.t = from;
  let crossed = onMidpoint === null;
  const app = useApp.getState();
  app.setPortal(to === 1 ? "opening" : "closing");
  // From here on, page content cross-fades at UI speed rather than loader speed.
  root().toggleAttribute("data-entered", true);
  cover(true);
  tween = gsap.to(portalState, {
    t: to,
    duration: (reduced ? dur.ui : enter.duration) * Math.abs(to - from),
    ease: ease.camera,
    onUpdate: () => {
      const passed = to === 1 ? portalState.t >= 0.5 : portalState.t <= 0.5;
      if (!crossed && passed) {
        crossed = true;
        onMidpoint?.();
      }
    },
    onComplete: () => {
      useApp.getState().setPortal(to === 1 ? "open" : "idle");
      cover(false);
    },
  });
}

/** Home -> project. `navigate` performs the route change at the midpoint. */
export function openPortal(slug: string, navigate: () => void) {
  const app = useApp.getState();
  const index = projectIndex(slug);
  if (app.portal !== "idle" || index < 0) return;
  portalState.nodeIndex = index;
  portalState.returnTo = scrollState.progress;
  app.setHoveredProject(null);
  // A short tick on phones that can (iPhones cannot: Safari has no vibration).
  if (typeof navigator.vibrate === "function" && window.matchMedia("(pointer: coarse)").matches) navigator.vibrate(12);
  run(1, 0, navigate, app.reducedMotion);
}

/** Project -> home. */
export function closePortal(navigate: () => void) {
  const app = useApp.getState();
  if (app.portal !== "open") return;
  run(0, 1, navigate, app.reducedMotion);
}

/**
 * The route changed without the portal (first load, or the browser's
 * back/forward buttons). Bring the portal in line with where we are.
 */
export function syncPortal(slug: string | null) {
  const app = useApp.getState();
  if (slug) {
    const index = projectIndex(slug);
    if (index < 0) return;
    // Arriving from another project page: the camera moves on to this node.
    const fromAnotherProject = app.portal === "open" && portalState.nodeIndex !== index;
    portalState.nodeIndex = index;
    if (portalState.returnTo === null || fromAnotherProject) portalState.returnTo = projectProgress(index);
    if (app.portal === "idle") {
      // Direct visit: no transition, the page is simply there.
      tween?.kill();
      portalState.t = 1;
      app.setPortal("open");
    }
    return;
  }
  // Back on the home page while the portal is still open: finish closing.
  if (app.portal === "open") run(0, 0.5, null, app.reducedMotion);
}

/** Bell curve of distortion and the lasting dim, both from t. */
export function portalAmounts(t: number) {
  const dim = Math.min(1, Math.max(0, (t - 0.4) / 0.6));
  return { warp: enter.warp * Math.pow(Math.sin(Math.PI * t), 1.2), dim: dim * dim * (3 - 2 * dim) };
}

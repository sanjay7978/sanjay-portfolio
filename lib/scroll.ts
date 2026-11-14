import Lenis from "lenis";
import gsap from "gsap";
import { scroll as scrollTokens } from "./motion";
import { clamp01, sceneAt } from "./ranges";
import { scrollState, useApp } from "./store";

interface StageEntry {
  el: HTMLElement;
  start: number;
  end: number;
}

let lenis: Lenis | null = null;

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

function readStages(): StageEntry[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-stage]")).map((el) => ({
    el,
    start: Number(el.dataset.start),
    end: Number(el.dataset.end),
  }));
}

export function setScrollLocked(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

function scrollToProgress(progress: number) {
  const y = progress * maxScroll();
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

/** Put the home page back where the visitor left it (after a project page). */
export function restoreScroll(progress: number) {
  scrollToProgress(progress);
  // The router may reset the scroll after this runs; apply it again.
  requestAnimationFrame(() => scrollToProgress(progress));
  window.setTimeout(() => scrollToProgress(progress), 120);
}

/**
 * Universe mode only. Turns the scroll position into one 0..1 progress value,
 * marks the stage that owns it, and (unless motion is reduced) adds inertia.
 * Returns a cleanup function.
 */
export function startScroll(reducedMotion: boolean): () => void {
  const stages = readStages();

  const update = () => {
    const max = maxScroll();
    const progress = max > 0 ? clamp01(window.scrollY / max) : 0;
    scrollState.progress = progress;
    for (const s of stages) {
      const active = progress >= s.start && (progress < s.end || s.end >= 1);
      s.el.toggleAttribute("data-active", active);
    }
    const scene = sceneAt(progress);
    const app = useApp.getState();
    if (scene !== app.activeScene) app.setActiveScene(scene);
  };

  // Keyboard: tabbing into a stage that is off screen brings its scene up.
  const onFocus = (event: FocusEvent) => {
    const target = event.target as HTMLElement | null;
    const stage = target?.closest<HTMLElement>("[data-stage]");
    if (!stage || stage.hasAttribute("data-active")) return;
    const start = Number(stage.dataset.start);
    const end = Number(stage.dataset.end);
    scrollToProgress(start + (end - start) * 0.5);
  };

  let tick: ((time: number) => void) | null = null;
  if (!reducedMotion) {
    lenis = new Lenis({ lerp: scrollTokens.lerp });
    lenis.on("scroll", update);
    tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  document.addEventListener("focusin", onFocus);
  update();

  return () => {
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
    document.removeEventListener("focusin", onFocus);
    if (tick) gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
    for (const s of stages) s.el.removeAttribute("data-active");
    scrollState.progress = 0;
  };
}

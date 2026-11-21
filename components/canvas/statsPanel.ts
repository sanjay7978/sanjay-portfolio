import { perfState, recentMean, recentPercentile } from "@/lib/perf";
import { scrollState, useApp } from "@/lib/store";

const format = (n: number, digits = 1) => (Number.isFinite(n) ? n.toFixed(digits) : "-");
const count = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);

/** The ?stats read-out: plain text, refreshed twice a second. */
function describe(): string {
  const s = perfState;
  const interval = recentMean(s.interval, s.frames, 60);
  const app = useApp.getState();
  const worstHitch = s.hitches.reduce<(typeof s.hitches)[number] | null>(
    (worst, h) => (worst && worst.ms >= h.ms ? worst : h),
    null,
  );
  return [
    `FPS ${format(1000 / interval, 0)}   frame ${format(interval)} ms   p95 ${format(recentPercentile(s.interval, s.frames, 0.95, 60))}   worst ${format(recentPercentile(s.interval, s.frames, 1, 60), 0)}`,
    `main thread ${format(recentMean(s.cpu, s.frames, 60))} ms per frame`,
    `draw calls ${s.calls}   triangles ${count(s.triangles)}   programs ${s.programs}`,
    `geometries ${s.geometries}   textures ${s.textures}`,
    `tier ${app.tier}   dpr ${format(s.dpr, 2)}   scene ${app.activeScene}   scroll ${format(scrollState.progress, 3)}`,
    `slow frames ${s.hitches.length}${worstHitch ? `   worst ${worstHitch.ms} ms at ${worstHitch.at} (${worstHitch.scene})` : ""}`,
    s.capped ? "frame rate held down by the browser, not the device" : "",
    s.declines.length > 0 ? `stepped down: ${s.declines.map((d) => `${d.from} (${d.reason})`).join(", ")}` : "",
    s.renderer,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Adds the read-out to the page; returns the function that removes it. */
export function mountStatsPanel(): () => void {
  const panel = document.createElement("pre");
  panel.setAttribute("aria-hidden", "true");
  Object.assign(panel.style, {
    position: "fixed",
    left: "12px",
    top: "64px",
    zIndex: "60",
    margin: "0",
    padding: "8px 10px",
    maxWidth: "calc(100vw - 24px)",
    overflow: "hidden",
    font: "11px/1.5 var(--font-jetbrains), ui-monospace, monospace",
    color: "var(--c-text)",
    background: "color-mix(in srgb, var(--c-base) 85%, transparent)",
    border: "1px solid var(--c-line)",
    pointerEvents: "none",
    whiteSpace: "pre",
  });
  document.body.appendChild(panel);
  const id = window.setInterval(() => {
    panel.textContent = describe();
  }, 500);
  return () => {
    window.clearInterval(id);
    panel.remove();
  };
}

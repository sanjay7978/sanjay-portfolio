// The scroll -> time map from docs/PLAN.md §2, as data.
// progress is 0..1 over the whole page. Each scene owns a range.

export const SCENES = [
  { id: "hero", start: 0, end: 0.1 },
  { id: "about", start: 0.1, end: 0.2 },
  { id: "beat", start: 0.2, end: 0.23 },
  { id: "projects", start: 0.23, end: 0.62 },
  { id: "skills", start: 0.62, end: 0.73 },
  { id: "journey", start: 0.73, end: 0.85 },
  { id: "dark", start: 0.85, end: 0.88 },
  { id: "contact", start: 0.88, end: 1 },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];
export type Range = { start: number; end: number };

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function rangeOf(id: SceneId): Range {
  const scene = SCENES.find((s) => s.id === id);
  if (!scene) throw new Error(`Unknown scene: ${id}`);
  return scene;
}

export function sceneIndex(id: SceneId): number {
  return SCENES.findIndex((s) => s.id === id);
}

export function sceneAt(progress: number): SceneId {
  const p = clamp01(progress);
  for (const s of SCENES) if (p < s.end) return s.id;
  return "contact";
}

export function localProgress(range: Range, progress: number): number {
  return clamp01((progress - range.start) / (range.end - range.start));
}

/** Each project gets an equal slice of the projects range. */
export function projectRange(index: number, count: number): Range {
  const { start, end } = rangeOf("projects");
  const width = (end - start) / count;
  return { start: start + index * width, end: start + (index + 1) * width };
}

/** Within a project slice: approach, hold (camera nearly still), depart. */
export const PROJECT_HOLD = { from: 0.27, to: 0.73 } as const;

/**
 * For prefers-reduced-motion: the single resting point of whatever range
 * `progress` is in, so the camera shows one static pose per section.
 */
export function restProgress(progress: number, projectCount: number): number {
  const id = sceneAt(progress);
  const range = rangeOf(id);
  if (id !== "projects") return (range.start + range.end) / 2;
  const width = (range.end - range.start) / projectCount;
  const index = Math.min(projectCount - 1, Math.floor((progress - range.start) / width));
  const slice = projectRange(index, projectCount);
  return (slice.start + slice.end) / 2;
}

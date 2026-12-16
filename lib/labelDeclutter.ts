/**
 * Screen-space declutter for labels that follow 3D points. The graph is 3D,
 * so labels collide on screen however the nodes are spread: when two overlap,
 * the one with the higher priority stays and the other steps back. The result
 * eases toward its target so a label does not flicker as nodes drift.
 */

export type LabelBox = { x: number; y: number; w: number; h: number };

const PAD = 4;
const FADED = 0.12;
const EASE = 0.18;

export function declutter(boxes: LabelBox[], priority: number[], current: Float32Array) {
  const order = boxes.map((_, i) => i).sort((a, b) => priority[b] - priority[a] || a - b);
  const kept: LabelBox[] = [];
  for (const i of order) {
    const box = boxes[i];
    const hit = kept.some(
      (k) =>
        box.x < k.x + k.w + PAD &&
        k.x < box.x + box.w + PAD &&
        box.y < k.y + k.h + PAD &&
        k.y < box.y + box.h + PAD,
    );
    if (!hit) kept.push(box);
    const target = hit ? FADED : 1;
    current[i] += (target - current[i]) * EASE;
  }
}

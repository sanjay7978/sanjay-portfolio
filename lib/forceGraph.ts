import type { GraphLink, GraphNode } from "./skills";

const REPEL = 0.9;
const SPRING = 3;
const CENTRE = 0.35;
const DRAG_PER_SECOND = 3.5;

/**
 * A small force-directed layout: every node repels every other, links act
 * as springs, and a weak pull keeps the whole thing centred. With ~20 nodes
 * the all-pairs step is trivial, so it runs on the main thread.
 */
export class ForceGraph {
  readonly position: Float32Array;
  private readonly velocity: Float32Array;
  private readonly force: Float32Array;

  constructor(
    private readonly nodes: GraphNode[],
    private readonly links: GraphLink[],
  ) {
    const n = nodes.length;
    this.position = new Float32Array(n * 3);
    this.velocity = new Float32Array(n * 3);
    this.force = new Float32Array(n * 3);
    const clusters = Math.max(1, new Set(nodes.map((node) => node.cluster)).size);
    // Deterministic start: clusters around a ring, skills around their hub.
    let inCluster = 0;
    nodes.forEach((node, i) => {
      const a = (node.cluster / clusters) * Math.PI * 2;
      const hub = [Math.cos(a) * 1.9, Math.sin(a * 2) * 0.5, Math.sin(a) * 1.9];
      inCluster = node.hub ? 0 : inCluster + 1;
      const b = inCluster * 2.4 + node.cluster;
      const r = node.hub ? 0 : 0.8;
      this.position.set([hub[0] + Math.cos(b) * r, hub[1] + Math.sin(b) * r, hub[2] + Math.sin(b * 1.7) * r], i * 3);
    });
  }

  /** Advance the layout. `pinned` is held at (px, py, pz) while dragged. */
  step(dt: number, pinned = -1, px = 0, py = 0, pz = 0) {
    const { position: p, velocity: v, force: f, nodes, links } = this;
    const n = nodes.length;
    f.fill(0);

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = p[i * 3] - p[j * 3];
        const dy = p[i * 3 + 1] - p[j * 3 + 1];
        const dz = p[i * 3 + 2] - p[j * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz + 0.05;
        const push = REPEL / (d2 * Math.sqrt(d2));
        f[i * 3] += dx * push;
        f[i * 3 + 1] += dy * push;
        f[i * 3 + 2] += dz * push;
        f[j * 3] -= dx * push;
        f[j * 3 + 1] -= dy * push;
        f[j * 3 + 2] -= dz * push;
      }
    }

    for (const [a, b, rest] of links) {
      const dx = p[b * 3] - p[a * 3];
      const dy = p[b * 3 + 1] - p[a * 3 + 1];
      const dz = p[b * 3 + 2] - p[a * 3 + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
      const pull = (SPRING * (d - rest)) / d;
      f[a * 3] += dx * pull;
      f[a * 3 + 1] += dy * pull;
      f[a * 3 + 2] += dz * pull;
      f[b * 3] -= dx * pull;
      f[b * 3 + 1] -= dy * pull;
      f[b * 3 + 2] -= dz * pull;
    }

    const keep = Math.exp(-DRAG_PER_SECOND * dt);
    for (let i = 0; i < n * 3; i++) {
      v[i] = (v[i] + (f[i] - p[i] * CENTRE) * dt) * keep;
      p[i] += v[i] * dt;
    }

    if (pinned >= 0) {
      p.set([px, py, pz], pinned * 3);
      v.fill(0, pinned * 3, pinned * 3 + 3);
    }
  }
}

// The skills graph, derived entirely from data/content.ts.
// Nothing here is invented: links come from the clusters Sanjay listed and
// from projects whose tech lists name a skill.

import { projects, skills, type Project } from "@/data/content";

export interface GraphNode {
  id: string;
  label: string;
  cluster: number;
  /** Cluster hubs (e.g. "AI/ML") anchor their skills; they are not skills. */
  hub: boolean;
}
export type GraphLink = [from: number, to: number, rest: number];

const isNamed = (item: string) => !item.includes("[ADD");
const slug = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const graphNodes: GraphNode[] = skills.flatMap((cluster, c) => [
  { id: `hub-${cluster.id}`, label: cluster.name, cluster: c, hub: true },
  ...cluster.items.filter(isNamed).map((label) => ({ id: slug(label), label, cluster: c, hub: false })),
]);

const indexOfLabel = (label: string) => graphNodes.findIndex((n) => !n.hub && same(n.label, label));
const hubs = graphNodes.map((n, i) => (n.hub ? i : -1)).filter((i) => i >= 0);

export const graphLinks: GraphLink[] = [
  // each skill to its cluster
  ...graphNodes.flatMap((n, i): GraphLink[] => (n.hub ? [] : [[hubs[n.cluster], i, 0.95]])),
  // clusters in a ring, so the graph holds one shape
  ...hubs.map((hub, k): GraphLink => [hub, hubs[(k + 1) % hubs.length], 2.3]),
  // skills that appear together in a project's tech list, each pair once
  // (pairs shared by several projects would otherwise pull twice as hard and
  // knot the graph), and looser than the cluster links so labels stay apart
  ...[
    ...new Set(
      projects.flatMap((project) => {
        const used = project.tech.map(indexOfLabel).filter((i) => i >= 0);
        return used.flatMap((a, k) => used.slice(k + 1).map((b) => `${Math.min(a, b)}-${Math.max(a, b)}`));
      }),
    ),
  ].map((pair): GraphLink => {
    const [a, b] = pair.split("-").map(Number);
    return [a, b, 2.1];
  }),
];

const adjacency: Set<number>[] = graphNodes.map(() => new Set<number>());
for (const [a, b] of graphLinks) {
  adjacency[a].add(b);
  adjacency[b].add(a);
}

export const neighbours = (index: number) => adjacency[index];

/** Projects whose tech list names this skill. Empty until CONTENT.md is filled. */
export function projectsUsing(label: string): Project[] {
  return projects.filter((project) => project.tech.some((tech) => same(tech, label)));
}

export const skillIndex = (id: string | null) => (id ? graphNodes.findIndex((n) => n.id === id) : -1);

/** Shared between the canvas and the HTML labels, written every frame. */
export const graphState = {
  /** Per node: x, y in CSS px, visibility 0..1, brightness 0..1. */
  screen: new Float32Array(graphNodes.length * 4),
  /** Node under the pointer or focused in the list, or -1. */
  hover: -1,
  /** Node being dragged and where the pointer is (CSS px). */
  drag: { index: -1, x: 0, y: 0 },
};

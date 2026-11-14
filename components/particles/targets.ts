// Target shapes for the particle field. Every function returns RGBA floats,
// one texel per particle, ready to become a DataTexture.

import type { HeroLayout } from "@/lib/world";

/** The loader's noise field. Alpha carries a per-particle random seed. */
export function makeOrigin(count: number, layout: HeroLayout): Float32Array {
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    data[i * 4] = layout.centreX + (Math.random() - 0.5) * layout.viewWidth * 1.3;
    data[i * 4 + 1] = layout.centreY + (Math.random() - 0.5) * layout.viewHeight * 1.3;
    data[i * 4 + 2] = (Math.random() - 0.5) * 4;
    data[i * 4 + 3] = Math.random();
  }
  return data;
}

/** The orb: an even shell (Fibonacci sphere) with a thinner haze inside it. */
export function makeOrb(count: number, radius: number): Float32Array {
  const data = new Float32Array(count * 4);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * i;
    // Most particles sit on the surface; a cubed random pulls a few inward.
    const r = radius * (1 - 0.4 * Math.pow(Math.random(), 3));
    data[i * 4] = Math.cos(theta) * ring * r;
    data[i * 4 + 1] = y * r;
    data[i * 4 + 2] = Math.sin(theta) * ring * r;
    data[i * 4 + 3] = 1;
  }
  return data;
}

/** Draws the text on a 2D canvas and returns points that lie on the letters. */
export async function sampleText(text: string, count: number, layout: HeroLayout): Promise<Float32Array | null> {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-clash").trim();
  const font = `600 220px ${family || "sans-serif"}`;
  await document.fonts.load(font, text).catch(() => undefined);

  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 320;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const measured = ctx.measureText(text).width;
  const fit = Math.min(1, (canvas.width - 40) / measured);
  ctx.setTransform(fit, 0, 0, fit, canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = "#fff";
  ctx.fillText(text, 0, 0);

  const { data: pixels } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const filled: number[] = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      if (pixels[(y * canvas.width + x) * 4 + 3] > 128) filled.push(x, y);
    }
  }
  if (filled.length === 0) return null;

  const scale = layout.nameWidth / (measured * fit);
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const pick = Math.floor(Math.random() * (filled.length / 2)) * 2;
    data[i * 4] = (filled[pick] - canvas.width / 2 + Math.random() * 2) * scale + layout.nameX;
    data[i * 4 + 1] = -(filled[pick + 1] - canvas.height / 2 + Math.random() * 2) * scale + layout.centreY;
    data[i * 4 + 2] = (Math.random() - 0.5) * 0.06;
    data[i * 4 + 3] = 1;
  }
  return data;
}

/** Deterministic random numbers, so the filaments are the same every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

export const SYNAPSE = { nodes: 46, filaments: 84 } as const;

/** Junctions of the filaments, spread through the volume the camera dives through. */
export function makeSynapseNodes(): Float32Array {
  const rand = seeded(23);
  const nodes = new Float32Array(SYNAPSE.nodes * 3);
  for (let i = 0; i < SYNAPSE.nodes; i++) {
    const angle = rand() * Math.PI * 2;
    // Kept off the camera's axis so nothing sits in the lens.
    const radius = 0.7 + rand() * 2.7;
    nodes[i * 3] = Math.cos(angle) * radius;
    nodes[i * 3 + 1] = Math.sin(angle) * radius * 0.8;
    nodes[i * 3 + 2] = 2.5 - rand() * 9;
  }
  return nodes;
}

/**
 * Particles laid along curved filaments between nearby junctions.
 * Alpha packs two values: integer part = filament index, fraction = position
 * along it. The render shader uses them to send pulses down each filament.
 */
export function makeSynapses(count: number): Float32Array {
  const rand = seeded(41);
  const nodes = makeSynapseNodes();
  const node = (i: number) => [nodes[i * 3], nodes[i * 3 + 1], nodes[i * 3 + 2]];
  const curves: number[][] = [];
  for (let f = 0; f < SYNAPSE.filaments; f++) {
    const a = Math.floor(rand() * SYNAPSE.nodes);
    // Link to one of the nearest few junctions.
    const near = Array.from({ length: SYNAPSE.nodes }, (_, i) => i)
      .filter((i) => i !== a)
      .map((i) => ({ i, d: Math.hypot(...node(i).map((v, k) => v - node(a)[k])) }))
      .sort((p, q) => p.d - q.d);
    const b = near[Math.floor(rand() * 4)].i;
    const [pa, pb] = [node(a), node(b)];
    const bend = pa.map((v, k) => (v + pb[k]) / 2 + (rand() - 0.5) * 1.1);
    curves.push([...pa, ...bend, ...pb]);
  }

  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const f = i % SYNAPSE.filaments;
    const c = curves[f];
    const u = Math.random();
    const w0 = (1 - u) * (1 - u);
    const w1 = 2 * (1 - u) * u;
    const w2 = u * u;
    for (let k = 0; k < 3; k++) {
      data[i * 4 + k] = w0 * c[k] + w1 * c[3 + k] + w2 * c[6 + k] + (Math.random() - 0.5) * 0.02;
    }
    data[i * 4 + 3] = f + u * 0.999;
  }
  return data;
}

/**
 * The accretion disk. Not positions: each texel holds orbital elements
 * (r = radius, g = starting angle, b = height above the disk plane), and
 * the simulation turns them into a moving position, faster nearer the hole.
 */
export function makeDisk(count: number, inner: number, outer: number): Float32Array {
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    // Squaring the random number crowds particles toward the inner edge.
    const radius = inner + (outer - inner) * Math.pow(Math.random(), 2);
    data[i * 4] = radius;
    data[i * 4 + 1] = Math.random() * Math.PI * 2;
    data[i * 4 + 2] = (Math.random() - 0.5) * 0.07 * radius;
    data[i * 4 + 3] = 1;
  }
  return data;
}

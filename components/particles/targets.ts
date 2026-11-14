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

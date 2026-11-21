// Measures the sound without listening to it. Renders every scene's bed
// offline (lib/audio.ts renderTour, through `?debug`), prints each scene's
// loudness, peak, where its energy sits and how wide it is, and writes the
// whole tour to .cache/sound-tour.wav for a human to listen to.
//
//   npm run dev                                    (in another terminal)
//   node scripts/sound-check.mjs                   the full mix
//   node scripts/sound-check.mjs drone             one layer alone (drone, air, pressure, shimmer)
//   node scripts/sound-check.mjs --base=http://localhost:3210
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
const args = process.argv.slice(2);
const BASE = (args.find((a) => a.startsWith("--base=")) ?? "--base=http://localhost:3000").slice(7);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const solo = args.find((a) => !a.startsWith("--")) ?? "";
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
await page.goto(`${BASE}/?mode=universe&debug`, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForFunction(() => window.__sound, null, { timeout: 120000 });
const result = await page.evaluate(async (solo) => {
  const seconds = 3;
  const buffer = await window.__sound.renderTour(seconds, 44100, solo || undefined);
  const rate = buffer.sampleRate;
  const L = buffer.getChannelData(0), R = buffer.getChannelData(1);
  const names = ["hero", "about", "beat", "projects", "skills", "journey", "dark", "contact", "inside"];
  // Average power spectrum (4096-point FFT) over the settled part of each scene.
  const N = 4096;
  const fft = (re, im) => {
    for (let i = 1, j = 0; i < N; i++) {
      let bit = N >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= N; len <<= 1) {
      const ang = (-2 * Math.PI) / len;
      for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(ang * k), d = Math.sin(ang * k);
        const a = i + k, b = a + len / 2;
        const tr = re[b] * c - im[b] * d, ti = re[b] * d + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  };
  const edges = [0, 150, 600, 2500, 22050];
  const stats = names.map((name, i) => {
    const from = Math.round((i * seconds + 1.5) * rate), to = Math.round((i + 1) * seconds * rate);
    let sum = 0, peak = 0, side = 0;
    for (let n = from; n < to; n++) { const m = (L[n] + R[n]) / 2; sum += m * m; side += ((L[n] - R[n]) / 2) ** 2; peak = Math.max(peak, Math.abs(L[n]), Math.abs(R[n])); }
    const bands = [0, 0, 0, 0];
    let frames = 0;
    for (let f = from; f + N <= to; f += N / 2, frames++) {
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let n = 0; n < N; n++) re[n] = ((L[f + n] + R[f + n]) / 2) * (0.5 - 0.5 * Math.cos((2 * Math.PI * n) / N));
      fft(re, im);
      for (let k = 1; k < N / 2; k++) { const hz = (k * rate) / N; const b = edges.findIndex((e, q) => hz >= e && hz < edges[q + 1]); bands[b] += re[k] ** 2 + im[k] ** 2; }
    }
    const total = bands.reduce((a, b) => a + b, 0) || 1;
    const count = to - from, db = (x) => (10 * Math.log10(x / count + 1e-12)).toFixed(1);
    return { name, rms: db(sum), peak: (20 * Math.log10(peak + 1e-12)).toFixed(1), shares: bands.map((b) => Math.round((100 * b) / total)), width: db(side) };
  });
  // 16-bit stereo WAV.
  const frames = L.length, bytes = new ArrayBuffer(44 + frames * 4), v = new DataView(bytes);
  const str = (o, s) => [...s].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + frames * 4, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, frames * 4, true);
  for (let n = 0; n < frames; n++) {
    v.setInt16(44 + n * 4, Math.max(-1, Math.min(1, L[n])) * 32767, true);
    v.setInt16(46 + n * 4, Math.max(-1, Math.min(1, R[n])) * 32767, true);
  }
  let bin = ""; const u8 = new Uint8Array(bytes);
  for (let k = 0; k < u8.length; k += 0x8000) bin += String.fromCharCode(...u8.subarray(k, k + 0x8000));
  return { stats, wav: btoa(bin) };
}, solo);
mkdirSync(".cache", { recursive: true });
if (!solo) writeFileSync(".cache/sound-tour.wav", Buffer.from(result.wav, "base64"));
console.log(`${solo || "mix"}: scene, rms dB, peak dB, energy % in <150 / 150-600 / 600-2.5k / >2.5k Hz, side dB`);
for (const s of result.stats) console.log(s.name.padEnd(9), s.rms.padStart(6), s.peak.padStart(6), "  " + s.shares.map((x) => String(x).padStart(3)).join(" "), s.width.padStart(7));
await browser.close();

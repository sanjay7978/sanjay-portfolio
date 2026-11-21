// Measures what each frame really costs, scene by scene.
//
//   npm run build && npx next start -p 3210      (in another terminal)
//   node scripts/perf-audit.mjs                   cost per scene, frame limit off
//   node scripts/perf-audit.mjs --variants=base,asteroids,pebbles,env,bloom
//                                                 the same with parts switched off (?off=);
//                                                 join parts with + to switch several off at once
//   node scripts/perf-audit.mjs --scan            slow frames over a full scroll at the
//                                                 normal frame rate, in a fresh profile
//
// Options: --base=http://localhost:3210 --tier=high|mid|low --dpr=1|2
//          --off=a+b    (with --scan) switch parts off for the scan
//          --software   draw with Chrome's software renderer (SwiftShader):
//                       far slower than any real GPU, a worst case
// Needs Google Chrome installed (it is driven through playwright-core).
//
// With its frame limit off, Chrome draws frames back to back, so the time
// between frames is the real cost of one frame on this machine, not the
// display's refresh interval.

import { chromium } from "playwright-core";

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value = "1"] = arg.replace(/^--/, "").split("=");
    return [key, value];
  }),
);
const BASE = args.base ?? "http://localhost:3210";
const TIER = args.tier ?? "high";
const DPR = Number(args.dpr ?? 1);
const VIEWPORT = { width: 1440, height: 900 };

/** Scroll stops: the middle of each scene. */
const STOPS = [
  ["hero", 0.03],
  ["dive", 0.15],
  ["beat", 0.215],
  ["project", 0.3136],
  ["skills", 0.675],
  ["journey", 0.8],
  ["approach", 0.87],
  ["hole", 1],
];
const INSIDE = "/projects/credit-risk-engine";
const SOFTWARE = args.software ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [];

const url = (path, off) =>
  `${BASE}${path}?mode=universe&stats&tier=${TIER}${off ? `&off=${off}` : ""}`;

async function ready(page) {
  await page.waitForFunction(() => !document.documentElement.dataset.loading && window.__perf, null, {
    timeout: 120000,
  });
}

/**
 * The site's own frame probe (FrameProbe): the time between the starts of
 * the canvas's last 120 frames. A separate requestAnimationFrame loop is not
 * used: with the frame limit off it can run several times per drawn frame.
 */
async function sample(page) {
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const p = window.__perf;
    const n = Math.min(p.interval.length, p.frames);
    const values = [];
    const cpu = [];
    for (let i = 0; i < n; i++) {
      const slot = (p.frames - 1 - i + p.interval.length) % p.interval.length;
      values.push(p.interval[slot]);
      cpu.push(p.cpu[slot]);
    }
    values.sort((a, b) => a - b);
    const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
    return {
      ms: mean(values),
      p95: values[Math.floor(values.length * 0.95)],
      cpu: mean(cpu),
      calls: p.calls,
      tris: p.triangles,
      tier: p.tier,
    };
  });
}

async function scrollTo(page, progress) {
  await page.evaluate((p) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * p), progress);
  await page.waitForTimeout(2600);
}

async function measureVariant(browser, off) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR });
  const page = await context.newPage();
  await page.goto(url("/", off), { waitUntil: "domcontentloaded", timeout: 120000 });
  await ready(page);
  await page.waitForTimeout(3000);
  const rows = {};
  for (const [name, progress] of STOPS) {
    await scrollTo(page, progress);
    rows[name] = await sample(page);
  }
  await page.goto(url(INSIDE, off), { waitUntil: "domcontentloaded", timeout: 120000 });
  await ready(page);
  await page.waitForTimeout(4000);
  rows.inside = await sample(page);
  const extra = await page.evaluate(() => ({
    renderer: window.__perf.renderer,
    declines: window.__perf.declines,
  }));
  await context.close();
  return { rows, extra };
}

const f = (n, d = 2) => (n === null || n === undefined || Number.isNaN(n) ? "-" : n.toFixed(d));
const k = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n));

async function audit() {
  const variants = (args.variants ?? "base").split(",");
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--disable-gpu-vsync", "--disable-frame-rate-limit", ...SOFTWARE],
  });
  const results = {};
  for (const variant of variants) {
    results[variant] = await measureVariant(browser, variant === "base" ? "" : variant.replaceAll("+", ","));
    process.stderr.write(`measured ${variant}\n`);
  }
  await browser.close();

  const names = [...STOPS.map(([name]) => name), "inside"];
  const base = results[variants[0]];
  console.log(`\nTier ${TIER}, ${VIEWPORT.width}x${VIEWPORT.height} at DPR ${DPR}. ${base.extra.renderer}`);
  console.log(`Step-downs: ${JSON.stringify(base.extra.declines)}\n`);
  console.log("| Stop | Frame ms | p95 | Main thread ms | Draw calls | Triangles | Tier |");
  console.log("|---|---:|---:|---:|---:|---:|---|");
  for (const name of names) {
    const r = base.rows[name];
    console.log(`| ${name} | ${f(r.ms)} | ${f(r.p95)} | ${f(r.cpu)} | ${r.calls} | ${k(r.tris)} | ${r.tier} |`);
  }
  if (variants.length > 1) {
    console.log(`\nFrame ms with one part switched off (?off=)\n`);
    console.log(`| Stop | ${variants.join(" | ")} |`);
    console.log(`|---|${variants.map(() => "---:").join("|")}|`);
    for (const name of names) {
      console.log(`| ${name} | ${variants.map((v) => f(results[v].rows[name].ms)).join(" | ")} |`);
    }
  }
}

async function scan() {
  // Normal frame rate and a fresh profile: what a first-time visitor gets.
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: SOFTWARE });
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: DPR });
  const page = await context.newPage();
  const started = Date.now();
  await page.goto(url("/", (args.off ?? "").replaceAll("+", ",")), { waitUntil: "domcontentloaded", timeout: 120000 });
  await ready(page);
  const loader = Date.now() - started;
  await page.waitForTimeout(3000);
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const H = document.documentElement.scrollHeight - innerHeight;
        const start = performance.now();
        const step = () => {
          const t = Math.min(1, (performance.now() - start) / 30000);
          window.scrollTo(0, H * t);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        step();
      }),
  );
  await page.waitForTimeout(2000);
  // Into a project and back out: the portal, the screenshot panel.
  await scrollTo(page, 0.3136);
  await page.locator("[data-active] a", { hasText: /open project/i }).first().click();
  await page.waitForTimeout(4500);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(3500);
  const perf = await page.evaluate(() => ({
    hitches: window.__perf.hitches,
    declines: window.__perf.declines,
    frames: window.__perf.frames,
  }));
  await browser.close();
  console.log(`\nLoader finished after ${loader} ms. ${perf.frames} frames.`);
  console.log(`Step-downs: ${JSON.stringify(perf.declines)}`);
  console.log(`Frames over 50 ms: ${perf.hitches.length}\n`);
  console.log("| Scroll | Frame ms | Scene | Route |");
  console.log("|---:|---:|---|---|");
  for (const h of perf.hitches) console.log(`| ${h.at} | ${h.ms} | ${h.scene} | ${h.route} |`);
}

await (args.scan ? scan() : audit());

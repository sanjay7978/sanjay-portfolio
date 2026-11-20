# Plan 1: measure it, then make every device smooth

## Why first
Everything else adds weight. Frame rate has not been measured since milestone 7, when the scene drew 7 to 12 objects per frame. It now draws about 190,000 triangles, a reflection environment, an extra render at the black hole and up to 270 instanced rocks. Both test browsers on this Mac are capped at 30 frames per second, so the true number is unknown.

## Goal
60 frames per second on an ordinary laptop with integrated graphics, 30 or better on a mid-range phone, with numbers written down.

## Steps
1. **Get a real measurement.**
   - Sanjay scrolls the whole page in Chrome with the FPS meter on (DevTools, Rendering, Frame Rendering Stats) on his laptop and on a phone, and reports the lowest number and where.
   - Add a `?stats` flag that shows frame time, draw calls and triangles in a corner (`components/canvas/Universe.tsx`), so any device can report its own numbers.
2. **Find the expensive parts.** With `?stats`, switch things off one at a time through URL flags: asteroids, pebbles, reflections, bloom, the black hole's second render. Record the cost of each in `MEMORY.md`.
3. **Cut cost where it is not seen.**
   - Asteroids: draw only the rocks near the camera. Sort instances by distance along the corridor and set `InstancedMesh.count` to the visible window (`components/scenes/AsteroidField.tsx`).
   - Lower-detail copies of each rock for distant instances: extend `scripts/build-rocks.mjs` to write a second, simplified geometry.
   - Compress textures to KTX2 so they use a quarter of the GPU memory (needs the free `toktx` tool).
   - Skip the particle simulation step on frames when the field is hidden.
4. **Retune the three tiers** in `lib/tier.ts` from measured costs, not guesses: what each tier draws, at what resolution, with which effects.
5. **Add a frame-time guard.** If frames stay slow for two seconds, step down a tier (the existing `PerformanceMonitor` hook) and never step back up in the same visit.

## Files
`components/canvas/Universe.tsx`, `components/canvas/ScreenPass.tsx`, `components/scenes/AsteroidField.tsx`, `components/particles/ParticleField.tsx`, `lib/tier.ts`, `scripts/build-rocks.mjs`.

## Needs Sanjay
The scroll test on two devices. Nothing else.

## Done when
A table in `MEMORY.md` lists frame rate for hero, dive, a project, inside a project, skills, journey and black hole on three devices, and every row meets the goal.

## Risk
If a phone cannot hold 30, the low tier loses the asteroid field and reflections. The story still works without them.

---

## Status (2026-11-21): done on the M3, device test pending

### What was wrong
- **The 30 fps cap was never the site.** The testing browsers' profiles held the frame rate down. A freshly launched Chrome runs at 60, and thousands with its limit off.
- **The quality guard misread that cap.** drei's monitor stepped down on any 30 fps cap, so in those browsers the site quietly fell to its lowest quality.
- **Freezes, not frame rate, were the visible problem.** A first visit had 11 frozen frames of 80-396 ms, one each time a part of the world first appeared. Shaders were compiled at load for the screen, but the scene is drawn into an off-screen buffer, which needs different variants, so every material compiled a second time on first sight. A light appearing with the black hole, and rock colours added late, caused more recompiles.
- **At retina resolution the frame was mostly pixels.** The canvas's own anti-aliasing cost 2.5-3.7 ms a frame for a flat quad.

### What changed
- `?stats` read-out and `window.__perf` (`components/canvas/FrameProbe.tsx`, `statsPanel.ts`, `lib/perf.ts`), `?off=` switches, `scripts/perf-audit.mjs` (`npm run perf`, `npm run perf:scan`).
- Shaders compiled for the real buffer, again when models arrive (`CompileGate.tsx`, `lib/prewarm.ts`); textures decoded and uploaded on load; constant lights; rock colours from the start; screenshot panel compiled with a stand-in image.
- Canvas anti-aliasing off; scene buffer multisampled only below pixel ratio 1.5 and never on low; black hole's second pass at half resolution; disk gas cheaper.
- Rock field draws only what the camera can see; simplified rocks beyond 18 units, for pebbles and for the dive's shards.
- New guard: checks with a GPU fence whether the GPU is busy before stepping down; jumps to low below 20 fps; never steps back up.

### Measured on the M3 (frame cost with Chrome's frame limit off)
| Tier, pixel ratio | Before | After |
|---|---|---|
| High, 2 (retina) | 10-15 ms, p95 up to 32 | 3.4-4.7 ms (inside a project 6.2), p95 at most 7.5 |
| High, 1 | 3.0-4.3 ms | 2.0-2.8 ms |
| Mid, 1.5 | 6.7-8.8 ms | 2.2-3.6 ms |
| Low, 1 | not measured | 1.4-2.3 ms |

First-visit scroll, frames over 50 ms: 11 (up to 396 ms) before, 0-1 after, plus one 55-62 ms frame as the loader ends. Throttled loader: 2.16 s before, 2.29 s after (the compiling now happens behind the loader). Triangles in the corridor: 1.21M before, 41-76k after.

Worst case, Chrome's software renderer at the low tier: 1.4-11 ms per frame through the journey, 28-33 ms at the approach and the black hole.

### Not done, on purpose
- **KTX2 textures.** About 30 MB of GPU memory and no measurable frame cost; the transcoder would add about 200 KB.
- **Tier retune.** Waits for real device numbers below.

### Device table (needs Sanjay)
Open the site with `?stats` (for example `https://<site>/?stats`), scroll the whole page once, and note at each stop the first line of the read-out (FPS and frame time), plus anything under "slow frames" or "stepped down".

| Stop | Laptop | Phone |
|---|---|---|
| Hero | | |
| Dive (About) | | |
| A project | | |
| Inside a project | | |
| Journey | | |
| Black hole | | |
| Slow frames / stepped down | | |

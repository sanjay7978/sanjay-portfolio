# R Sanjay · Portfolio

A personal portfolio built as one continuous real-time 3D world. The page scrolls through a single story: **chaos → signal → intelligence → singularity**. One particle field carries the whole arc: it starts as noise, forms the name, becomes an orb, unravels into filaments and finally falls into a black hole.

Every word on the site is real HTML. The 3D layer is decoration and interaction; a plain "recruiter mode" shows the same content with no WebGL at all.

## Stack

Next.js 16 (App Router, TypeScript strict) · Three.js + React Three Fiber · GSAP · Lenis · Tailwind 4 · Zustand. No paid services, assets or API keys.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start
npm run lint && npx tsc --noEmit
```

Useful URLs while testing:

| URL | What it does |
|---|---|
| `/?mode=plain` | Recruiter mode: no 3D, same content |
| `/?mode=universe` | Force the 3D world |
| `/?tier=low` (or `mid`, `high`) | Force a quality tier |
| `/?debug` | Exposes the renderer as `window.__gl` |

## Editing content

All copy lives in [`data/content.ts`](data/content.ts), generated from [`docs/CONTENT.md`](docs/CONTENT.md). Anything still marked `[ADD]` is shown on the site as a dashed placeholder, on purpose: nothing is invented to fill a gap.

- **Signature:** put an SVG in `public/` and set `identity.signature` to its path (for example `/signature.svg`). Any colour works; it is drawn in the text colour.
- **Resume:** put the PDF in `public/` and set `links.resume`.
- **Project screenshots:** put them in `public/` and set each project's `media`.

## How it is put together

| Folder | Contents |
|---|---|
| `app/` | Routes, metadata, share image, sitemap, robots, 404, styles |
| `components/canvas/` | The one persistent canvas, camera rail, post-processing pass |
| `components/particles/` | The GPU particle field and its target shapes |
| `components/scenes/` | One component per scene |
| `components/nodes/` | One shader object per project |
| `components/dom/` | The HTML layer: sections, cursor, HUD, toggles |
| `shaders/` | GLSL, imported as strings |
| `lib/` | Scroll, motion tokens (`motion.ts`), colour tokens, store, audio, portal |
| `docs/` | Plan, art direction, content source, screenshots per milestone |

Ground rules are in [`CLAUDE.md`](CLAUDE.md); the running project log is [`MEMORY.md`](MEMORY.md).

## 3D assets

The rocks are photo-scanned models from [Poly Haven](https://polyhaven.com) (CC0). `node scripts/build-rocks.mjs` downloads the sources into `.cache/` and writes compact geometry and WebP textures to `public/models/`, including a simplified copy of each rock for distant ones.

The machined core in the hero and the seven project monuments are modelled in code, in Blender. `scripts/blender/machined_core.py` builds one of the core's six plates (grooves, fastener holes, bevels) and bakes its ambient occlusion with the other five in place. `scripts/blender/monuments.py` builds each project's plinth (with its engraved number and an ember inlay) and the mount fitted to its piece, baking soft contact shadows with stand-ins for the pieces. `npm run models` runs both (`-- --only=core` or `--only=monuments` for one, `-- --preview` for renders); it needs Blender (`brew install --cask blender`).

All outputs are committed, so these only need re-running to change a model.

## Fallbacks

- **No WebGL, or recruiter mode:** the server-rendered page, styled as a document. The 3D code is never downloaded.
- **Reduced motion:** the camera holds still on each scene and views cross-fade.
- **Weak GPU:** fewer particles, lower resolution, no post-processing. The tier also steps down live if frames drop.

## Measuring performance

Add `?stats` to any URL to see frames per second, frame time, draw calls, triangles, slow frames and the quality tier in the corner. Add `?off=` with a comma-separated list (`asteroids`, `pebbles`, `env`, `post`, `bloom`, `front`, `particles`, `dust`, `core`, `nodes`, `gas`, `dof`, `haze`, `shafts`, `touch`) to switch parts of the world off and see what each costs.

With a production build running on port 3210 (`npm run build && npx next start -p 3210`) and Google Chrome installed:

```bash
npm run perf                                   # cost per scene, Chrome's frame limit off
npm run perf -- --tier=mid --dpr=1.5           # another quality tier and pixel ratio
npm run perf -- --variants=base,asteroids,post # the same with parts switched off (dof+haze: several at once)
npm run perf -- --software --tier=low          # Chrome's software renderer: a worst case
npm run perf:scan                              # frames over 50 ms in a first-visit scroll
```

The site picks a quality tier from the GPU, then a guard steps it down if frames stay slow for two seconds. Before stepping down it checks whether the GPU itself is busy; if not, the browser is holding the frame rate down (an energy saver) and the quality stays.

## Sound

Off until the visitor turns it on; then the sound code loads, and everything is synthesised with Web Audio (no audio files). Each scene has its own bed, near things are heard from their side, and the fly-in has its own rise and close. To check it without listening, with `npm run dev` running:

```bash
node scripts/sound-check.mjs          # loudness and spectrum per scene; writes .cache/sound-tour.wav
node scripts/sound-check.mjs air      # one layer alone: drone, air, pressure or shimmer
```

## Deploying (Vercel, free tier)

1. Import the GitHub repository at vercel.com/new. The defaults are correct; no environment variables are required.
2. The site address used in the sitemap, canonical links and share image comes from Vercel's production URL automatically. For a custom domain, set `NEXT_PUBLIC_SITE_URL` (for example `https://example.com`) and redeploy.

The GitHub activity line in the contact section reads the public GitHub API without a key, at build time, and refreshes about once a day. If the request fails, the line is left out.

## Easter egg

Type `sanjay` anywhere on the page.

## Credits

Rock scans by Poly Haven (CC0) · Clash Display by Indian Type Foundry (Fontshare, free licence, self-hosted) · JetBrains Mono (OFL).

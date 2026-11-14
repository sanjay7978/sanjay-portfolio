# PLAN.md: Architecture and build plan

> Status: **approved 2026-11-14.** M1 built; see MEMORY.md for current state.
> Companion: `docs/ART_DIRECTION.md` (look, type, motion, storyboard).

## 1. Four decisions everything else hangs on

### 1.1 One persistent canvas
A single `<Canvas>` is mounted in the root layout and never unmounts. It is loaded with `next/dynamic` (`ssr: false`), so three.js is not in the initial bundle. Because it survives route changes, the portal into `/projects/[slug]` and the way back are one continuous shot.

### 1.2 DOM first, canvas second
Every section is server-rendered semantic HTML built from `data/content.ts`. The canvas sits behind it (`position: fixed`, `z-index: 0`, `aria-hidden`). Consequences:
- LCP comes from HTML text, not from WebGL.
- SEO and screen readers get the full content.
- The three fallbacks become one feature (see §7).

### 1.3 One particle system for the whole story
The same GPGPU particles appear in every scene. Only the target and the force field change:

| Story beat | Particles become |
|---|---|
| CHAOS (loader) | random noise, then the letters "R SANJAY", then a shockwave |
| SIGNAL (hero, about) | the orb, then synapse filaments the camera flies through |
| INTELLIGENCE (projects, skills, journey) | sparse dust and starfield, pulled gently toward the active node |
| SINGULARITY (contact) | an accretion disk falling into the black hole |

This is cheaper than seven separate systems, and it makes the arc literal: the visitor watches the same matter get organised and then consumed.

### 1.4 Scroll is time
Lenis produces one normalised `progress` (0 to 1). It is written to the store without triggering React renders (transient subscription). `CameraRail` samples a position spline and a look-at spline at `progress`. Each scene derives its own local 0 to 1 from its range. GSAP ScrollTrigger is used only for DOM reveals, driven by the Lenis scroll.

## 2. Scroll → camera/time map

Total scroll height is about 1100vh on desktop, 800vh on mobile.

| Range | Scene | What the camera does | DOM |
|---|---|---|---|
| pre-scroll | 0 Loader | Locked, slow push-in. Scroll is locked until the shatter ends. | Counter, skip hint |
| 0–10% | 1 Hero | Slow orbital drift, mouse parallax | Headline, role line, scroll hint |
| 10–20% | 2 About | Pulls back slightly (anticipation), then dives into the orb | Bio (scramble), stats |
| 20–23% | Quiet beat | Still. Particles almost gone. | One line of type on black |
| 23–62% | 3 Projects | Spline from node to node, 7 stops of ~5.5% each. Eases into each node, overshoots slightly, settles. | Project index, HUD card for the active node |
| 62–73% | 4 Skills | Wide, slow dolly around the graph. Drag rotates the graph. | Skill list, linked projects |
| 73–85% | 5 Journey | Travels alongside the beam | Timeline entries igniting |
| 85–88% | Darkness | Drift. Nothing on screen but faint dust. | Nothing |
| 88–100% | 6 Contact | Everything falls inward. Final hold facing the black hole. | CTA, links, copy-email, footer |

Within the Projects range each node gets: 1.5% approach, 2.5% hold (camera nearly still, readable), 1.5% departure. Scroll snapping is not used; the hold is long enough to read.

Keyboard: `Tab` moves through sections and projects in DOM order, and focusing an element scrolls `progress` to that element's range. `1`–`7` jump to projects.

## 3. Folder structure

```
app/
  layout.tsx                 fonts, metadata, JSON-LD, <UniverseMount/>, <ModeToggle/>
  page.tsx                   the 7 sections as HTML
  projects/[slug]/page.tsx   project page (generateStaticParams, generateMetadata)
  not-found.tsx              "lost in space"
  opengraph-image.tsx        next/og
  sitemap.ts, robots.ts, icon.tsx
components/
  canvas/     UniverseMount.tsx (dynamic import), Universe.tsx, CameraRail.tsx,
              Effects.tsx, TierProvider.tsx, PortalPass.tsx
  scenes/     LoaderScene, HeroScene, AboutScene, ProjectsScene, SkillsScene,
              JourneyScene, ContactScene            (one component per scene)
  nodes/      RouterNode, CrystalNode, PacketNode, RadarNode, PulseNode,
              SplitterNode, EnvelopeNode            (one per project)
  particles/  ParticleField.tsx, simulation.ts, targets.ts
  dom/        sections/*, HudCard, Cursor, ModeToggle, SoundToggle,
              MagneticButton, ScrambleText, SplitReveal, LoaderOverlay
materials/    one factory per reusable ShaderMaterial
shaders/      *.vert.glsl, *.frag.glsl, lib/{noise,curl,fresnel,sdf}.glsl
lib/          motion.ts   (every easing and duration; nothing else defines them)
              store.ts    (Zustand)
              scroll.ts   (Lenis + ScrollTrigger wiring)
              ranges.ts   (the scroll map above, as data)
              tier.ts, audio.ts, dispose.ts, github.ts (build-time fetch)
data/         content.ts  (generated from docs/CONTENT.md)
public/       fonts/, resume.pdf, signature.svg, media/
```

Rules: no file over ~300 lines, no copy hardcoded in components, GLSL imported as strings via a loader configured in `next.config`.

## 4. Scene architecture

Each scene component is given `local` (its 0 to 1 progress) and `visible` (range plus a margin). A scene that is not visible renders nothing and pauses its `useFrame` work.

| Scene | 3D | Notes |
|---|---|---|
| Loader | Particle field with text target | Target positions sampled from "R SANJAY" drawn on a 2D canvas. Progress is real: fonts ready, 3D chunk loaded, `renderer.compileAsync` done. Click or any key skips. Hard cap 3s. |
| Hero | Orb (particles), headline distortion | Cursor repels and ripples the orb via a force uniform. The headline is real HTML; the distortion is a canvas plane that mirrors it. |
| About | Synapse filaments inside the orb | Thin instanced lines with a travelling pulse. Bio scrambles in, stats count up. |
| Projects | 7 nodes on the spline | Only the 2–3 nearest nodes animate. Raycast hover sets `hoveredProject`. Click starts the portal. |
| Skills | Force graph | `d3-force-3d` on the main thread (about 25 nodes). Instanced spheres plus line segments. Clicking a skill highlights its projects in the DOM list. |
| Journey | Beam and milestone markers | One stretched quad with a scrolling shader. Markers ignite as `local` passes them. |
| Contact | Black hole | Screen-space lensing pass plus an accretion disk made of the particle field. Social links orbit in DOM (CSS transforms driven by the store), so they stay real links. |

### Portal (signature moment 2)
1. Click a node: `portal.state = 'opening'`, scroll locks, the camera pushes toward the node.
2. `PortalPass` (full-screen post pass) ramps a liquid distortion centred on the node's screen position.
3. At the midpoint, `router.push('/projects/slug')`. The project page HTML fades in over the warped canvas.
4. `portal.state = 'open'`. The canvas keeps a slow ambient version of that node behind the page.
5. Back (button, `Esc`, or browser back) plays the same timeline in reverse and restores the scroll position.

Direct visits to `/projects/slug` skip the portal and render the page immediately.

## 5. Shader list

| Shader | Used by | Technique |
|---|---|---|
| `simulation` | particles | GPGPU ping-pong FBO, curl noise, attraction to a target texture, pointer force |
| `particles` | particles | Point sprites, size by depth, HDR colour for emissive bloom |
| `headline` | hero | Mouse-driven displacement of the headline texture |
| `synapse` | about | Pulse travelling along instanced lines |
| `router` | node 1 | Branching paths, one branch lights up at a time |
| `crystal` | node 2 | Fresnel plus iridescence, noise-driven fracture lines |
| `packet` | node 3 | Instanced packets between two nodes, some drop and resend |
| `radar` | node 4 | Rotating sweep, blips that fade |
| `pulse` | node 5 | Scrolling waveform line |
| `splitter` | node 6 | One stream dividing into several |
| `envelope` | node 7 | Orbiting quads and a net grid |
| `beam` | journey | Scrolling noise along a quad, additive |
| `lensing` | contact | Screen-space UV bend around the hole centre, plus disk |
| `portal` | transition | Liquid warp plus brief chromatic split |
| `cursorTrail` | global | Low-resolution trail buffer that offsets scene UVs |
| `finish` | global | Film grain and vignette in one pass |

Shared GLSL lives in `shaders/lib/`.

## 6. State model (Zustand)

```
progress        number    0–1, written by Lenis, read in useFrame (no re-render)
activeScene     enum      derived from progress
mode            'universe' | 'plain'    persisted, also ?mode=plain
tier            'high' | 'mid' | 'low'
reducedMotion   boolean
loader          { progress: number, done: boolean }
hoveredProject  slug | null
portal          { state: 'idle'|'opening'|'open'|'closing', slug, origin: [x,y] }
activeSkill     id | null
sound           { enabled: boolean }
pointer         { x, y, vx, vy }        transient
```

## 7. Fallbacks (one mechanism)

| Situation | Behaviour |
|---|---|
| Recruiter mode (toggle, always visible top-right, also `?mode=plain`) | `mode = 'plain'`. Same DOM, 2D editorial styling, the 3D chunk is never requested. Projects are on screen without scrolling far. |
| No WebGL / context lost | Automatically `mode = 'plain'`. |
| `prefers-reduced-motion` | Universe stays, but the camera uses one static pose per section with cross-fades. No shatter flash, no portal warp (a fade instead), no hyperspace. |
| Mobile | Low tier, shorter scroll, no DOF or chromatic, touch replaces hover (tap a node once for the HUD card, again to enter). Device-orientation parallax behind an explicit permission button on iOS. |

## 8. Performance strategy

| Tier | Detected as | Particles | DPR cap | Post-processing |
|---|---|---|---|---|
| High | discrete GPU | ~100k (320² texture) | 2 | bloom, DOF, chromatic, grain, vignette |
| Mid | integrated GPU (the 60fps target) | ~65k (256²) | 1.5 | bloom, grain, vignette |
| Low | mobile, weak GPU | ~16–25k (128²–160²) | 1 | grain, vignette, sprite glow instead of bloom |

- `detect-gpu` picks the starting tier; drei `PerformanceMonitor` steps down (never up more than once) if frame time slips.
- Selective bloom: emissive materials output HDR values above 1 and bloom uses a luminance threshold of 1. Same look as a selection pass, one fewer render.
- One draw call for particles, instancing for nodes, lines and skills. Target under 60 draw calls.
- Scenes outside their range do no work.
- Bundle: initial JS holds React, Next, Lenis, GSAP core and the DOM components. three, R3F, drei, postprocessing and d3-force-3d are in the lazy chunk. Budget: under 250KB gzipped initial.
- Fonts: self-hosted through `next/font`, preloaded, `font-display: block` behind the loader so there is no FOUT.
- Sound is synthesised with Web Audio. No audio files.
- Disposal: a `useDisposable` helper in `lib/dispose.ts` wraps every geometry, material, texture and render target. Checked each milestone with the three.js devtools.

Measured each milestone and logged in MEMORY.md: FPS (desktop, integrated, mobile), LCP, initial JS gzipped, draw calls.

## 9. Milestones

| | Scope | Done when |
|---|---|---|
| M1 | Next.js setup, `git init`, Tailwind, fonts, `content.ts`, Lenis, `ranges.ts`, CameraRail with placeholder geometry, loader (real progress, no shatter polish yet), plain-mode skeleton with all content | Scrolling moves the camera through 7 labelled placeholders; plain mode shows every section |
| M2 | GPGPU particles, hero orb, cursor forces, custom cursor, headline distortion, loader shatter (signature 1) | Orb holds 60fps on the mid tier |
| M3 | About dive, synapses, scramble text, stat counters, quiet beat | |
| M4 | 7 nodes, HUD card, portal (signature 2), project pages | Portal in and back is continuous at 60fps |
| M5 | Skills graph, journey beam | |
| M6 | Black hole (signature 3), contact DOM, sound, easter egg | |
| M7 | Post-processing polish, tier tuning, mobile, reduced motion, no-WebGL | All budgets met and recorded |
| M8 | Metadata, OG image, sitemap, robots, JSON-LD, 404, favicon, README, Vercel | Live URL |

Every milestone ends with the self-review loop from PROMPT.md §8.3 (Playwright at 1440 / 1280 / 390, juror scoring, fix the 3 weakest things, devtools check) and a MEMORY.md update.

## 10. Open items for Sanjay

1. **Choose a palette and a type pairing** in `docs/ART_DIRECTION.md`. Needed before M2; better before M1.
2. **`docs/CONTENT.md` is mostly `[ADD]`.** Every project is missing problem, solution, results, tech, hardest bug and "what I'd do differently"; NIDS has no one-liner. Bio, one-liner, email, LinkedIn and resume are missing too. I will keep placeholders visible and never invent values, so M3 (about) and M4 (project pages) will look unfinished until these are filled.
3. **Tech stack count:** `[ADD]` or I count the skills list (currently 14 named).
4. **Repo:** I propose `git init` at M1 and a GitHub repo before M8.
5. **Versions:** latest stable Next.js, React, R3F and Tailwind at the time of M1, pinned in `package.json` and recorded in MEMORY.md.

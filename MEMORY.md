# MEMORY.md: Project memory

> **Protocol for Claude Code:** read this file at the START of every session. At the END of every session, update: Current status, the Milestone checklist, the Decisions log, Performance numbers, Known issues, Sanjay's feedback, Next session starts with, and add one line to the Session log.
> Keep this file under ~250 lines. When the Session log grows long, roll older entries into a one-paragraph summary. Record decisions and their reasons, not code.

---

## Current status
- **Phase:** Plan 5 content in review (2026-12-04, branch `plan5-content`): every `[ADD]` is gone. Content comes from Sanjay's resumes (`~/Desktop/rsumes`), his GitHub repos and project READMEs; seven projects (NIDS and Power Splitter replaced by Kernel Log Analyzer and Kelvin). Plans 1-4 merged (#16-#20). **Not deployed.**
- **Live URL:** https://sanjay-portfolio-sanjay20.vercel.app (Vercel project sanjay20/sanjay-portfolio, auto-deploys `main`; behind Vercel Authentication until Sanjay turns Deployment Protection off). Note: sanjay-portfolio.vercel.app is someone else's site.
- **Repo:** https://github.com/sanjay7978/sanjay-portfolio (private). M1 is PR #1 from `m1-foundation` into `main`; Sanjay merges PRs himself.

## Next session starts with
Lag pass (2026-12-19) is uncommitted on branch `perf-smooth` (from main after PR #24); Sanjay to try it, then commit/PR. Open: swap /resume.pdf for R_Sanjay_Resume_AI_ML_GenAI_Engineer.pdf once exported without the phone number; a "what I'd do differently" for CI Doctor and Kelvin; the 56 ms GPU stall at the first project (0.314). Still owed: the Plan 1 device table (real phone, a non-Apple laptop). No Claude attribution in commits or PR descriptions.

## Milestone checklist
- [x] M0: PLAN.md + ART_DIRECTION.md approved (palette chosen)
- [x] M1: setup, Lenis, camera rail, loader, content.ts, recruiter-mode skeleton
- [x] M2: hero orb + particles + cursor effects
- [x] M3: about scene + text effects
- [x] M4: projects constellation + portal + project pages
- [x] M5: skills graph + timeline
- [x] M6: contact black hole + sound + easter egg
- [x] M7: post-processing polish, performance, mobile / reduced-motion / no-WebGL
- [x] M8: SEO, README (code done)
- [ ] Vercel deploy (needs Sanjay)
- [x] M9: physical universe 1/3: lighting, rock core, asteroid field
- [x] M10: physical universe 2/3: solid project nodes
- [x] M12: fly inside a project; no empty stretches of scroll
- [x] M13: disk crossing the hole, rock breaking apart in the dive, asteroid depth
- [x] M14: real content, screenshots and live data for three projects
- [~] Plan 1: performance. Merged (PR #16); device table pending (Sanjay)
- [x] Plan 2: hand-made models. Machined core (PR #17) and seven project monuments; the plinths are the grounds
- [x] M11: physical universe 3/3: black hole volume, hero composition, polish (depth of field left out, see trade-offs)
- [x] Plan 3: air and lens. Glow drawn apart over shared depth, depth of field, lit haze, light shafts, soft corners
- [x] Plan 4: interaction and sound. Sanjay kept the sound after the offline tour (2026-11-21)

## Decisions log (approved: don't change without asking)
| Date | Decision | Why |
|------|----------|-----|
| 2026-11-14 | Stack: Next.js + R3F + GSAP + Lenis + Tailwind + Zustand, Vercel free tier | Brief requirement, all free |
| 2026-11-14 | 3 signature moments: loader shatter, project portal, black hole | Restraint over quantity |
| 2026-11-14 | Recruiter mode / skip is mandatory | Usability; recruiters need projects within 10s |
| 2026-11-14 | PROPOSED (not yet approved): one persistent canvas in the root layout | Portal in/out stays one continuous shot |
| 2026-11-14 | PROPOSED: DOM-first; plain mode = recruiter mode = no-WebGL fallback | LCP from HTML, SEO, a11y, one fallback mechanism |
| 2026-11-14 | PROPOSED: one GPGPU particle system reused across all scenes | Cheaper, and makes CHAOS → SINGULARITY literal |
| 2026-11-14 | Palette: **A Ember** (approved by Sanjay) | Not cyan/violet; heat fits the story and the accretion disk |
| 2026-11-14 | Display font: **Clash Display Variable** (Fontshare, self-hosted) · Mono: **JetBrains Mono** (approved by Sanjay) | Variable weight animates with the orb; mono for HUD labels |
| 2026-12-16 | CDC Mail Tracker removed (Sanjay); CI Doctor takes its slot as project 02 with the armillary/envelope monument; goal line "Summer 2027 internship in AI/ML or software engineering" in hero, contact, journey and meta; content from `~/Documents/final resumes` | Sanjay's request; CI Doctor leads two of his three resumes |
| 2026-12-16 | GitHub links restored for credit-risk-engine: Sanjay is making his private repos public | Sanjay: "I will make the repos public" |
| 2026-12-19 | Pitch for full-stack, AI/ML and AI-engineer recruiters (Sanjay): role "AI/ML, Generative AI & full-stack engineering student"; project order Credit Risk, DevPulse AI, CI Doctor, Smart Router, Kelvin, Kernel Log Analyzer, UDP AI Transfer; skills grouped GenAI & LLMs / Machine learning / Full-stack / DevOps & cloud / Systems | Follows R_Sanjay_Resume_AI_ML_GenAI_Engineer.pdf (his resume of 2026-12-19) |
| 2026-12-19 | Scroll and camera tightened (Sanjay: "shouldn't feel lag or delay at all"): Lenis lerp 0.09 -> 0.15, camera spring 24/5.9 -> 80/15.2 (damping ratio 0.6 -> 0.85), look-at damping 4.5 -> 10 | The stacked smoothing trailed the scroll by most of a second; this replaces the Plan 4 overshooting "weight" with a near-critical spring |
| 2026-11-14 | PLAN.md architecture approved with the palette and type choices: persistent canvas, DOM-first plain mode, single particle system, scroll map | See docs/PLAN.md §1–2 |

| 2026-11-14 | Stages: each section is a tall scroll spacer with a `position: fixed` inner panel shown while its range is active (not `position: sticky`) | The 3% beats are shorter than the viewport, so sticky cannot pin them |
| 2026-11-14 | Server renders plain mode; an inline head script upgrades to universe when WebGL2 exists and the visitor has not opted out | Works with no JS / no WebGL, no flash, LCP comes from HTML |
| 2026-11-14 | Next.js 16.4.6, React 19.3, R3F 9.8, drei 10.7, three 0.187, Tailwind 4.3, GSAP 3.15, Lenis 1.3, Zustand 5.1 | Latest stable at M1 |
| 2026-11-14 | Body copy set in JetBrains Mono (not yet confirmed by Sanjay) | Only two fonts were approved; Clash Display is unreadable at body size |

| 2026-11-14 | Particle sim is position-only (no velocity texture): curl-noise flow plus exponential pull to a target, in one float render target | Stable, cheap, and enough for the look; one sim pass + one draw call |
| 2026-11-14 | Accent in the hero = the orb core plus the cursor's wake only; the cursor lets go when the dive starts | Keeps the accent under 5% of the frame |

| 2026-11-14 | Synapses are a third target of the same particle field (orb unravels into 84 curved filaments); pulses are computed in the render shader from a value packed into the target's alpha | No extra draw calls or geometry; the "one particle system" idea holds |
| 2026-11-14 | The particle field is fully faded by the end of the about range, so the quiet beat is type on black | The storyboard's almost-empty moment |
| 2026-11-14 | Commits carry no Claude co-author line (Sanjay, 2026-11-14) | His preference; PR workflow unchanged |

| 2026-11-14 | M4 split into two PRs: nodes + hover card, then portal + project pages | Largest milestone; keeps each PR reviewable |
| 2026-11-14 | Nodes share `NodeShell` (position, grow-in/out, shader clock, hover) and `materials/nodeMaterial.ts`; four of the seven share one fragment shader (`glow.frag`) and differ only in their vertex shader | Seven personalities for about ten small shaders |
| 2026-11-14 | Canvas pointer events are read from `document.body` (`eventSource`), because the HTML layer covers the canvas | Lets nodes be hovered while real HTML text sits on top |

| 2026-11-15 | Portal is a hand-written full-screen pass (`PortalPass`, render priority 1), not @react-three/postprocessing. Off = scene drawn straight to screen | No new dependency, zero cost when idle; M7 can still add the library for bloom |
| 2026-11-15 | **Physical universe** (approved by Sanjay, reference igloo.inc): keep story, scroll, palette and type; add scanned, lit surfaces. See ART_DIRECTION.md addendum | Points of light on black read as a graphic; surfaces that catch light read as a place |
| 2026-11-15 | Rocks ship as a custom quantised `.bin` plus WebP maps, not glTF | No GLTFLoader in the bundle; all four rocks total 680 KB |
| 2026-11-15 | Reflections come from an environment built in code (`Surroundings.tsx`: dark room, four glowing panels, PMREM once), not an HDRI file | Nothing to download; panel colours come from the palette |
| 2026-11-15 | Glass is reflection-only (black body, additive blending), not a transmission pass | A refraction pass re-renders the scene; this costs one draw call |
| 2026-11-15 | Each node keeps its animated light idea and gains a solid body for it to run on (steel frame, glass shell, dish, bed, prism, gimbal) | The idea of each project stays readable; the surface gives light somewhere to land |
| 2026-11-16 | **Opening a project flies the camera inside its node** (asked for by Sanjay, reference igloo.inc). The node grows and stays beside the page; the liquid warp is kept at 35% only to cover the route swap. Replaces "portal = screen warp" | The click should feel like going into the thing, not like a page change |
| 2026-11-16 | **No empty screens** (asked for by Sanjay). The quiet beat and the dark before the hole are no longer silences: rocks pass through the beat, and the dark is now the approach to a visible, growing hole. Scene labels renamed Drift and Approach | He read the silences as "nothing on screen" |
| 2026-11-16 | The journey beam runs along a steel rail with a ring at each milestone | The audit showed the journey lit 0.1% of the frame |
| 2026-11-16 | The disk's near half is drawn a second time on camera layer 2 (`FRONT_LAYER`) into its own target and added inside the hole's shadow after the lens. Objects opt in with `layers.enable` and drop their far half in `onBeforeRender` | The lens pass blacks out the shadow, which also erased the part of the disk that should pass in front of it |
| 2026-11-16 | Project content may be taken from the project's own repository README (approved by Sanjay for his private repos). Nothing is paraphrased into new claims; fields the README does not cover stay `[ADD]` | His repos already hold measured results and screenshots; `docs/CONTENT.md` records the source of each field |
| 2026-11-16 | No simulated demos. A node may only show real material: a real screenshot, measured numbers, or live data | A faked result would not survive a recruiter's follow-up question |
| 2026-11-16 | The screenshot panel sits outside the node's scaled group, at a fixed world size between camera and node | Inside the group it grew with the node and was hidden inside solid nodes |
| 2026-11-21 | Shaders are compiled for the buffer the scene is really drawn into (`CompileGate`: a stand-in half-float target), again whenever a model or screenshot arrives (`requestPrewarm`), and textures are decoded and uploaded on load | Compiling for the screen built the wrong variant, so every material compiled again on first sight: 11 freezes of 80-396 ms per first visit |
| 2026-11-21 | The set of lights never changes (the disk's point light lives in `Lights.tsx` permanently, all lights also on `FRONT_LAYER`); instanced rocks have per-instance colour from mount | A light appearing, or colour added later, recompiled every lit material mid-scroll |
| 2026-11-21 | No canvas anti-aliasing. The scene buffer is multisampled (2x) only below pixel ratio 1.5 and never on low; the black hole's front pass is half resolution | Canvas MSAA cost 2.5-3.7 ms a frame at retina for a flat quad; retina frames went from 10-15 ms to 3.4-4.7 ms on the M3 |
| 2026-11-21 | Quality guard is `FrameProbe`, not drei's PerformanceMonitor: before stepping down it checks with a GPU fence whether the GPU finishes well inside the frame; if so the browser is capping the rate (energy saver) and quality stays. Below 20 fps it jumps straight to low | drei's monitor stepped down on any 30 fps cap, so capped browsers silently got the lowest quality. drei is now unused but kept in package.json (part of the approved stack) |
| 2026-11-21 | The rock field draws only rocks inside the view and nearer than the fog's far edge; beyond 18 units, and for pebbles and dive shards, a simplified copy (about 15% of the triangles, built by `scripts/build-rocks.mjs` with meshoptimizer) | 1.21M triangles in the corridor became 41-76k |
| 2026-11-21 | **Hero object: the machined core** (chosen by Sanjay over "mind in stone" and "relic"): six gunmetal plates of a spherized cube, ember seams, white-hot centre; a corner faces the camera. Replaces the scanned rock core and the dive's rock shards (`Shards.tsx`, `emberMaterial.ts` and the `core` rock deleted) | Plan 2: objects made for this site, not found ones |
| 2026-11-21 | Models are written as Blender Python scripts (`scripts/blender/`), run headless by `npm run models`, and exported to the site's compact format (no glTF loader). Sanjay chose scripted modelling over modelling himself or a free base model | Reproducible, reviewable, adjustable by editing numbers; Blender 5.3 installed with Homebrew |
| 2026-11-21 | One plate is built and baked (AO with the five neighbours in place) and drawn six times as one instanced mesh; the seam glow is a per-vertex mask packed in the normal's fourth byte | The plates are identical by symmetry, so one bake serves all six |
| 2026-11-21 | `requestPrewarm()` returns a promise; things that would compile on sight (the core) stay hidden until it settles. A permanent ember point light at the orb lights the plates' insides (constant light set) | Drawing the core before its shader finished cost 53-69 ms frames |
| 2026-11-21 | Each project stands on a **monument**: a machined plinth (slab for wide pieces, drum for compact ones) with its number engraved in Clash Display and an ember inlay that brightens at the active project, plus a mount fitted to the piece. The animated pieces stay in code; the monuments replace the packet hosts and the heartbeat's bed | Plan 2 part B; one family in the core's language |
| 2026-11-21 | The plinths are Plan 2's "grounds": baked with stand-ins for each piece (`monuments.py`), so they carry soft contact shadows | A separate platform would repeat them |
| 2026-11-21 | Monuments load one after another starting 1.2 s after the loader, and show only once compiled. Exported at half scale (positions / 2) to fit the int16 format | 830 KB of meshes should not compete with the first view |
| 2026-11-15 | Portal `t` runs 0 -> 1; the route changes at t = 0.5, under the peak of the warp. The frame swells out of the node (magnify), with a colour split | Reads as falling in; hides the page swap |
| 2026-11-15 | On a project page the world freezes at that project's scroll progress and the page scrolls on top; home scroll position is restored on return | One continuous world across routes |
| 2026-11-15 | Direct visits to a project URL skip the loader and the portal | Shared links must open instantly |

| 2026-11-15 | Skills physics is a hand-written force layout (`lib/forceGraph.ts`), not d3-force-3d | ~20 nodes; 90 lines, no dependency |
| 2026-11-15 | Skill labels are real HTML that follows the nodes and doubles as the drag/hover/click handles; the list of skill buttons is the keyboard and screen-reader route | Text stays crisp; no point raycasting; accessible |
| 2026-11-15 | Graph links come only from content: skill -> its cluster, clusters in a ring, and skills named together in a project's tech list | Never invent which project used which skill |

| 2026-11-15 | The accretion disk is the fourth target of the particle field: each texel holds orbital elements and the sim computes a Kepler orbit. The field reappears at 85.8% and streams across space into orbit as you scroll | "Everything collapses" is literal, and costs no new draw call |
| 2026-11-15 | Lensing and hyperspace are extra modes of the one screen pass (`PortalPass` / `portal.frag`). The hole's shadow is forced black inside the photon ring | One pass, three jobs; avoids a mirrored image inside the ring |
| 2026-11-15 | Sound is Web Audio synthesis only (drone + UI blips + sweeps), built on first toggle | No audio files; nothing loads until asked |
| 2026-11-15 | Hyperspace jump lands at the black hole; from there it jumps back to the start | A jump should go somewhere |

| 2026-11-15 | Post-processing is hand-written in `ScreenPass` (no @react-three/postprocessing): bright pass + two blur rounds at quarter size, then one final pass for lensing/portal/hyperspace/bloom/vignette/grain | No new dependency; 6 small passes; off entirely on the low tier |
| 2026-11-15 | Bloom is selective by construction: only deliberately hot things are written above 1.0 (dense particles, pulses, accent marks, the core), threshold 0.9 | "Selective bloom, never global" without a selection pass |
| 2026-11-15 | Chromatic aberration is off everywhere except the portal's brief colour split | Even a trace fringed white particles violet: off-palette |
| 2026-11-15 | Film grain is added in display colour space, after conversion | Added in linear space it clipped at black and lifted the shadows to grey |
| 2026-11-15 | Depth of field not built (superseded 2026-11-21, below) | Scenes hold one subject on black; nothing for DOF to separate. Revisit only if asked |
| 2026-11-21 | Depth of field built (Plan 3), on the solid layer only | Sanjay went on to Plan 3, whose main item it is. Drawing glow apart over the shared depth removes the smear that kept it out |
| 2026-11-21 | Anything with additive blending is glow: moved to `GLOW_LAYER` by its material (`glowLayer.ts`), drawn over the solids, never blurred | No hand tagging; a new glowing thing joins without being told. Normal-blended transparent things stay solid |
| 2026-11-21 | Haze is computed exactly along each ray around up to four light sources, not ray-marched | No banding, a few texture reads; light glow is cut by solids in front |
| 2026-11-21 | Haze colour is warm white with little accent; the accent stays under 5% | Ember-coloured haze turned whole frames red |
| 2026-11-21 | Solid and glow targets use R11G11B10F (4 bytes a pixel) where not multisampled | Halved the split's memory traffic; at retina the split went from +2 ms to under +1 |
| 2026-11-21 | Sound beds per scene (drone, air, pressure, shimmer), set from offline measurements, root at A2; kept by Sanjay | A1 put the whole drone below 150 Hz, which laptop speakers cannot play. The sound module loads only when sound is turned on |
| 2026-11-21 | The camera follows the rail on a spring (damping ratio ~0.6) instead of easing | Scroll with weight: a small run past each stop and a settle. Jumps over 8 units still ease |
| 2026-11-21 | Core drag is mouse only; rocks react to fine pointers only; the monument also follows phone tilt | A finger on the core or the field must still scroll the page |

## Art direction quick reference (fill in after approval)
- Mood words: Quiet. Gravitational. Exact. (proposed)
- Palette (Ember): base #05060A · navy depth #0A1020 · text #EDEBE6 · muted #8A8F9C · accent #FF5A1F · glow #FFF1E0
- Fonts: display Clash Display Variable · mono JetBrains Mono
- Easing tokens (proposed): reveal expo.out · camera power4.inOut · spring stiffness 220 / damping 18
- Scroll map (proposed): loader pre-scroll · hero 0–10% · about 10–20% · quiet beat 20–23% · projects 23–62% · skills 62–73% · journey 73–85% · darkness 85–88% · contact 88–100%

## Performance numbers (measure every milestone)
| Milestone | Desktop FPS | Integrated-GPU FPS | Mobile FPS | LCP | Initial JS (gz) | Draw calls | Notes |
|-----------|-------------|--------------------|------------|-----|-----------------|------------|-------|
| M1 | 60.1 (1440x900, worst frame 18ms) | Apple M3 is the test GPU (integrated-class); no separate low-end laptop tested | not measured on a device | 76ms on localhost, unthrottled (not a real-network number) | 212 KB (3D lazy chunk 250 KB) | not measured (three.js devtools not run) | Loader completes in ~1.6s locally. FPS measured in headless Chromium at DPR 1 during a 6s full-page scroll. |
| M2 | 60.2 idle with cursor in the orb, 60.0 during a full-page scroll (1440x900, worst frame 18ms) | Apple M3 is the test GPU; no weaker laptop tested | not measured on a device | 60ms on localhost, unthrottled | 214 KB (3D lazy chunk 254 KB) | not measured (three.js devtools not run) | Loader ~1.6s locally. Headless Chromium, DPR 1. Particle count depends on the detected tier (320²/256²/128²); which tier the test run used was not recorded. |
| M3 | 60.1 while scrolling through the hero-to-beat dive (1440x900, worst frame 18ms) | Apple M3 only | not measured on a device | not re-measured | 214 KB (3D lazy chunk 254 KB) | not measured | Headless Chromium, DPR 1. |
| M4 part 1 | 60.1 while scrolling through all seven nodes (1440x900, worst frame 18ms) | Apple M3 only | not measured on a device | not re-measured | 215 KB (3D lazy chunk 259 KB) | not measured | Headless Chromium, DPR 1. |
| M4 part 2 | 60.2 during a portal transition (1440x900, worst frame 18ms) | Apple M3 only | not measured on a device | not re-measured | 219 KB (3D lazy chunk 261 KB) | not measured | Headless Chromium, DPR 1. |
| M5 | 60.1 while scrolling through skills and journey (1440x900, worst frame 18ms) | Apple M3 only | not measured on a device | not re-measured | 221 KB (3D lazy chunk 263 KB) | not measured | Headless Chromium, DPR 1. Initial JS is creeping up (212 -> 221 KB over five milestones); budget is 250. |
| M6 | 60.0 while scrolling 84% -> 100% through the collapse (1440x900, worst frame 18ms) | Apple M3 only | not measured on a device | not re-measured | 224 KB (3D lazy chunk 265 KB) | not measured | Headless Chromium, DPR 1. Sound could not be listened to in a headless browser: only the toggle and that nothing errors were checked. |
| M7 | 60.0 over a full-page scroll with post-processing on; 60.2 on the forced low tier (1440x900, worst frame 18-19ms) | Apple M3 only | not measured on a device | 288ms throttled (9 Mbps, 60ms RTT, 4x CPU, cold cache); but see note | 224 KB (3D lazy chunk 266 KB) | 7-12 per frame, including 6 post passes | First real measurements. Loader ends at 2.05s throttled (budget 3s). LCP is the loader's own text, so 288ms flatters it: content is readable when the loader ends, ~2s. Memory plateaus at 29 geometries / 11 textures / 36 programs over five full scroll passes; JS heap steady ~22-25MB; switching to plain mode leaves 0 geometries and 0 textures. Lighthouse (desktop): Accessibility 100, Best Practices 100, SEO 100. Lighthouse performance score not run. |
| M8 | not re-measured (no change to the 3D layer) | Apple M3 only | not measured on a device | not re-measured | 221 KB (sum of gzipped script chunks on the plain home page) | unchanged | Share image is rendered on demand (dynamic route), 46 KB PNG. Home page revalidates daily because of the GitHub pulse. |
| M9 | **not valid**: the test browser was capped at 30 fps this session (the plain page with no canvas also read 30.0) | Apple M3 only | not measured on a device | not re-measured | not re-measured | 6 in the project range | Up to 189k triangles in view on the high tier (three instanced draws for the rocks). Models and textures: 680 KB, loaded after the canvas starts. |
| M10 | **not valid**: browser still capped at 30 fps (plain page also 30.0); every node held the cap | Apple M3 only | not measured on a device | not re-measured | not re-measured | 10 at a project | 194k triangles in view on the high tier. 50 geometries / 24 textures live; 0 / 0 after switching to plain mode. Loader time not re-measured (the environment map is now generated at start-up). |
| M11 | **not valid**: 30.0 in two different browsers (Playwright Chromium and Chrome via DevTools), including a page with no canvas; the site held that cap everywhere, one 133ms hitch in a 15s full scroll | Apple M3 only | not measured on a device | not re-measured | not re-measured | not re-read | Loader ends 1.6s unthrottled with the environment map built at start-up. ~189k triangles through projects, skills and journey. 39 geometries / 25 textures live at the hole; 0 / 0 after switching to plain mode. |
| M12 | **not valid**: browsers still capped at 30 fps | Apple M3 only | not measured on a device | not re-measured | not re-measured | not re-read | Empty-frame audit at 1440 (share of canvas pixels lit, per 1% of scroll): beat 0.0% -> 7-8%; journey 0.1% -> 2-6%; dark 0.0-0.2% -> 0.7-3%. Lowest point now 0.7% at scroll 0.87, with the hole in view. Audit not run at 390. Asteroid counts raised to 52 / 34 / 14 per variant. |
| M13 | **not valid**: browsers still capped at 30 fps | Apple M3 only | not measured on a device | not re-measured | not re-measured | not re-read | Empty-frame audit at 1440 in 2% steps: lowest 1.3% lit, at scroll 0.88. 65 geometries / 26 textures live mid-page; 0 / 0 after switching to plain mode. One extra scene render (disk only) while the lens is active. Pebbles add 120 / 70 / 0 instances. |
| M14 | not measured (no change to the scroll scene) | Apple M3 only | not measured on a device | not re-measured | not re-measured | unchanged | Two screenshots, 55 KB and 65 KB WebP, fetched only when their project is entered. 0 geometries / 0 textures after switching to plain mode. |
| Plan 1 | Frame cost on the M3 with Chrome's frame limit off (`npm run perf`): high at retina 3.4-4.7 ms per frame (inside a project 6.2, p95 at most 7.5); high at 1x 2.0-2.8; mid at 1.5x 2.2-3.6; low at 1x 1.4-2.3. Before: high at retina 10-15 ms, p95 up to 32 | not measured on a real integrated GPU. Chrome's software renderer (far slower than any GPU), low tier: 1.4-11 ms to the journey, 28-33 ms at the approach and hole | not measured on a device | 240 ms (loader text); loader ends 2.29 s throttled (9 Mbps, 60 ms, CPU 4x), was 2.16 | 224 KB (3D chunk 270) | 10-23 | First-visit scroll (`npm run perf:scan`): frames over 50 ms went from 11 (up to 396 ms) to 0-1, plus one 55-62 ms frame as the loader ends. M9-M13 rows above say "not valid": the cause was the MCP browsers' profiles capping at 30 fps, not the site |
| Plan 2a | M3, frame limit off: hero 4.5 ms at retina on high (4.0 with the rock core), dive 4.3; low tier 2.0 / 1.9 | not measured | not measured on a device | not re-measured | unchanged (models load after the page) | 13 at the hero | Core: 6 x 11,880 triangles in one instanced draw. Models: core plate 198 KB + 56 KB AO, replacing the 438 KB rock core. First-visit scroll: 0 frames over 50 ms in three runs. |
| Plan 2b | M3, frame limit off: a project at retina 3.9 ms on high (4.2 before), inside a project 6.9; low tier 1.4 | not measured | not measured on a device | not re-measured | unchanged | 19 at a project | Monuments: 3,400-9,600 triangles each, 71-204 KB meshes (830 KB) + 6-60 KB AO maps, lazy. First-visit scroll: 0 frames over 50 ms in two runs. |
| Plan 4 | M3, frame limit off: unchanged from Plan 3 (retina hero 4.8 ms, a project 4.7, hole 5.6, inside 6.7) | not measured | not measured on a device | not re-measured | 223.6 KB (sound code no longer in the first load) | unchanged | First-visit scan: 0 and 3 frames over 50 ms (51-55 ms, at load and at 0.314, as on `main`). Sound beds -17.7 to -22 dB RMS per scene, -26 inside a project, peaks under -6 dB. |
| Lag pass (2026-12-19) | M3, frame limit off, retina (canvas now 1.5x on high): 2.6-3.9 ms per scene, p95 at most 7.1 (hole). Before, at 2x: 6.0-9.1, p95 up to 17.3 (hero) | not measured | not measured on a device | not re-measured | unchanged | 16-28 | First-visit scan: 1 and 0 frames over 50 ms (56 ms at 0.314, GPU-side, seen since Plan 3); before: 3 (121 at load, 54, 57). Profiles: the main-thread time was the CPU waiting on the GPU inside GL calls, not our JS. Legibility layers cost nothing measurable (A/B, 4 rounds, medians). |
| Plan 3 | M3, frame limit off: high at retina 3.9-5.5 ms (2.8-4.9 with `off=dof,haze,shafts`), inside a project 6.7; high at 1x 2.5-3.4; mid at 1.5x 1.9-5.0 (noisy); portal fly-in 5.4-8.9 at retina (+0.5-1) | not measured | not measured on a device | not re-measured | unchanged | 15-27 (6 more full-screen passes) | Split + DOF first cost ~2 ms at retina; haze + shafts 0.1-0.4. Compact float targets brought the net cost of Plan 3 to ~0.4-0.8 ms. First-visit scan: a 60 ms frame at 0.314 in every run, on `main` too (not Plan 3). Low tier unchanged: 51 programs from the start. |

## Cheaper-technique trade-offs (an effect was kept but done more cheaply)
| Effect | Original approach | Cheaper approach used | Visual difference |
|--------|-------------------|-----------------------|-------------------|
| Headline distortion that follows the mouse | A WebGL plane mirroring the headline, distorted in a shader | Real HTML letters whose variable-font weight drops near the cursor | Letters thin out instead of warping; text stays crisp, selectable and accessible, and costs no draw call |
| Bloom flash on the shatter | Post-processing bloom | Particles briefly brighten and grow (a uniform), plus one thin ring mesh | No light bleed beyond the particles; revisit when selective bloom lands in M7 |
| Cursor trail that distorts the scene | Full-screen fluid distortion pass | In the hero, the cursor carves a hole in the orb and leaves an ember wake in the particles | Nothing distorts outside the orb yet; the screen-space pass is planned with the portal pass (M4) or M7 |
| Canvas resolution on high (2026-12-19) | Full retina, DPR 2 | DPR 1.5 on high, 1.25 on mid (`lib/tier.ts`) | Canvas a touch softer up close; HTML text unchanged; grain, depth of field and glow hide it. Frames went from 6-9 ms to 2.6-3.9 ms at retina, inside a 120 Hz frame |
| Depth of field (M11) | A depth-based blur pass | Built in Plan 3: glow drawn in its own target over the solids' depth, blur on the solids only, at half the CSS resolution | Glow never blurs; dust defocuses itself in its own shader |
| Volumetric fog (Plan 3) | Ray-marched fog with 3D noise | Exact light integral along each ray, density from a 32³ noise texture sampled once per light | No shadows inside the haze (air behind the core is lit too); light shafts stand in for them at the core and the hole |

## Known issues / TODO
- [x] All `[ADD]` items filled from resumes and repos (2026-12-04). Empty fields are now `null` and hidden, not shown as placeholders.
- [ ] Hardest problem is documented for 5 of 7 projects (not DevPulse, CDC); "what I'd do differently" for 5 (not Kelvin, DevPulse, CDC). Those sections are hidden until Sanjay supplies them. Kernel Log Analyzer and CDC have no screenshot (media hidden).
- [ ] The skip link points to `/#projects`; axe still flags it on project pages (target not on that page). Works by navigating home.
- [ ] Next.js prefetch of a visible project page preloads its screenshot and Chrome warns it was unused (a warning, not an error).

- [ ] Console warning `THREE.Clock deprecated` comes from R3F 9 internals, not our code.
- [ ] Dragging rotates nothing: you pull nodes, you cannot spin the whole graph.
- [ ] The journey beam is thin (1px line plus beads); it could use more presence once bloom exists (M7).
- [ ] Fixed in M5: since M2 the cursor ring showed its link state over everything, not only links.
- [ ] Phone tilt parallax (with the iOS permission prompt on first touch) is written but has never run on a device.
- [ ] WebGL context-loss fallback (switch to plain mode) is written but untested: could not trigger a real loss.
- [ ] Measurements come from a renderer debug hook (`?debug`) read through Playwright, not the three.js devtools extension. `?tier=low|mid|high` forces a tier.
- [ ] Sound: Sanjay chose to keep it after the offline tour of the beds (`.cache/sound-tour.wav`, 2026-11-21). The one-shot cues (rock passes, monument notes, the fly-in and its chord) are not in that tour and have not been heard in the running site.
- [ ] The lensed disk does not arc over the top of the hole (the film look); it reads as a flat band crossing a black disc with a ring.
- [ ] "Next project" on a project page is a plain link (no portal between projects; the camera just moves to the next node behind the page).
- [ ] Browser forward into a project snaps open with no transition.
- [ ] The cursor's screen-space distortion trail could now reuse PortalPass; still not built.
- [ ] The HUD card is mouse-only; on touch the section's own text carries the same information.
- [ ] Router and radar lines are 1px GL lines, so they look thin on high-DPI screens.
- [ ] Not tested on a real phone or a low-tier GPU; the half-float fallback path is untested.
- [ ] Project pages (/projects/[slug]) do not exist yet (M4).

- [ ] The share image has never been checked in a real share-card previewer (needs a public URL).
- [ ] The tab title on blur and the animated favicon were checked by reading the DOM in a headless browser, not by eye in a real tab strip.
- [ ] `THREE.Clock` deprecation warning in the console (from three 0.187 via R3F); harmless, not ours to fix yet.
- [ ] An unknown URL under `/projects/` shows the 404 over empty space, as intended, but returns through a normal link, not the portal.

- [ ] Plan 1 device table is empty: needs Sanjay's laptop and phone with `/?stats`.
- [ ] One frame of 55-62 ms as the loader ends (the whole page restyles when `data-loading` is removed, under the shatter flash). Left as is.
- [ ] Do not use `EXT_disjoint_timer_query_webgl2` on Macs: ANGLE Metal reports GPU times larger than the whole frame. The guard uses a fence instead.
- [ ] Textures are not KTX2-compressed: about 30 MB of GPU memory, not a frame-time cost; the transcoder would add about 200 KB. Revisit only if a phone runs short of memory.
- [ ] The low tier has no anti-aliasing (canvas MSAA is off for everyone); edges on the glass shells are slightly rough at 1x.
- [ ] The machined core's plate is 198 KB; a coarser inner face (it is rarely seen) could halve it.
- [ ] The hero headline still overlaps the lower left of the core at 1440 (as it did the rock); deliberate layering, not a defect, unless Sanjay dislikes it.
- [ ] Blender prints deprecation warnings for `use_nodes` (removed in Blender 6); update `scripts/blender/*.py` when moving to Blender 6.
- [ ] The monument meshes total 830 KB (the transfer's is 204 KB); a normal-map bake from a high-detail copy onto a simpler mesh would cut that, at the cost of a texture per monument.
- [ ] The router monument has no stand-in in its bake (its rods are thin), so it casts no contact shadow on its slab.
- [ ] Big asteroids sometimes drift close behind a monument at its hold view; the field's clearance around nodes could widen.
- [ ] Asteroids are mostly seen on their shadowed side and read dim; consider a rim light or moving the key in M11.
- [ ] The hero headline still covers most of the rock core at 1440; recompose in M11.
- [ ] A dust point very close to the camera draws as a grey square during the dive (seen at scroll 0.14). Older than M9; give Dust a round sprite or a near fade.
- [ ] Scanned rocks are open underneath; they are kept facing the camera. A rock seen exactly side-on can show a flat base.

- [ ] Colours on lit materials are linear: an albedo of 0.06 displays as mid grey. Use ~0.01 for near-black surfaces (learned on the radar dish).
- [ ] The router node runs off the right edge at 1440; the glass prism on the splitter is faint.
- [ ] Start-up cost of generating the environment map is unmeasured; check the loader time in M11.

- [ ] In `next dev` the console shows `GL_INVALID_VALUE: glGetProgramiv` warnings (seen from Sanjay's dev server tab); not seen in the production build. Probably StrictMode's double mount disposing a program mid-compile.
- [ ] The disk's near arc still does not cross in front of the hole (the screen pass forces the shadow black).

- [ ] Inside the router project, one bright rod runs under the page text; legible, but busy.
- [ ] The empty-frame audit (`scripts/gap-audit.mjs`) needs Playwright and `?debug`; it was run through the Playwright tool at 1440 only, in 1% steps rather than 0.5%.
- [ ] Browser forward into a project now uses the fly-in from wherever the scroll is; not checked frame by frame.

- [ ] On a phone the disk's bright band now crosses the orbiting links inside the hole; they stay legible but compete with it.
- [ ] The crossing joins the lensed disk at the photon ring with a visible step; the ring's glow mostly hides it.

- [ ] The GitHub links for Credit Risk Engine, DevPulse and CDC Mail Tracker point at private repositories and will 404 for visitors.
- [ ] Hovering a project logs a Next.js "preloaded but not used" warning for the project page's stylesheet; harmless.
- [ ] CDC Mail Tracker has no screenshot in its repository, so its node has no panel.
- [ ] Inside DevPulse the bed is a large dark shape at the bottom of the frame.

- [ ] A ~60 ms frame at scroll 0.314 (second project) on a first visit, in every scan; `main` has it too, so it predates Plan 3 (Plan 2's scans had none). Probably that project's screenshot texture arriving.
- [ ] At 1x the glow layer is not multisampled (only the solids are), so thin glow lines are slightly rougher at 1x than before Plan 3.
- [ ] Particles behind a blurred near rock are cut at the rock's sharp outline, inside its soft edge.
- [ ] R11G11B10F targets are untested off Apple GPUs; if a GPU cannot draw to them, `ScreenResources.compact` is the switch.
- [ ] At the black hole on a tall screen the haze fills much of the frame; legible, but warmer than on a wide one.
- [ ] Vibration on entering a project works only where `navigator.vibrate` exists (Android Chrome, not iPhone); never felt on a device.
- [ ] The core's drag and the rock drift were driven by a scripted mouse, not a hand; the spring's feel needs a human check.
- [ ] Particles orbiting the core do not follow it when it is turned by hand.

## Sanjay's feedback (likes / dislikes; always respect these)
- 2026-12-04: "don't leave any blank spaces"; take content from his resumes and GitHub; "don't add all or any unnecessary skills"; he is learning AI/ML and wants to become an AI engineer; joined VIT July 2024. Keep the site's skills to what a project or certification shows.
- 2026-11-21: chose Plan 4 (interaction) after Plan 3; after the sound tour, chose to keep the sound.
- 2026-11-21: said "next" after merging Plan 2, so Plan 3 was built.
- 2026-11-21: skipped the Plan 1 device test for now and went to Plan 2. Chose the machined core, Homebrew-installed Blender, and Claude scripting the models.
- 2026-11-16: asked what would make the portfolio much better, chose "make each node about the project", and approved using text, results and screenshots from his private repos on the public site.
- 2026-11-16: wants clicking a project to move inside it "like igloo.inc", and dislikes any stretch of scroll with nothing on screen. Treat silence and black frames as defects, not as pacing.
- 2026-11-15: liked the result through M8, but wants it to look as realistic as igloo.inc. Chose the "physical universe" direction over replacing the setting with a landscape.
- 2026-11-14: The Claude icon must not appear in commits: no `Co-Authored-By: Claude` line.

## Session log (one line per session)
- 2026-11-14 to 2026-11-16 (summary): kit created; PLAN and ART_DIRECTION approved (Ember palette, Clash Display + JetBrains Mono); M1-M8 built and merged as PRs #1-#9 (foundation, particles, about, projects and portal, skills and journey, black hole, polish, SEO); Sanjay asked for igloo.inc-level realism and chose the physical universe; M9-M11 built (scanned rocks and lights, solid nodes, black-hole gas and orbiting rocks); M9-M10 merged as PRs #10-#11. On 2026-11-16: M11-M13 merged as PRs #12-#14 (fly-in camera path, project page beside the node, empty-frame audit, asteroid corridor, disk front pass, shards, pebbles); M14 brought real content and screenshots for three projects from their READMEs.
- 2026-11-21: M14 merged as PR #15. Wrote docs/plans (six plans to match and beat igloo.inc). Plan 1: found the 30 fps cap was the MCP browsers, not the site; added `FrameProbe` (?stats, slow-frame log, fence-checked guard), `?off=` switches, `scripts/perf-audit.mjs`; fixed compile-on-first-sight freezes, light-count and instance-colour recompiles; canvas MSAA off; culled and simplified rocks; half-res front pass. Screenshots in docs/shots/plan1/.
- 2026-11-21: Plan 1 merged as PR #16. Plan 2 part A: installed Blender 5.3; `scripts/blender/machined_core.py` (plate: spherized-cube face, grooves, fastener holes via booleans, bevel, weighted normals, smart UV, AO bake, compact export) and `scripts/build-models.mjs`; `MachinedCore.tsx` (instanced plates, molten centre, gimbal rings, assemble and open animation); removed the rock core and shards. Screenshots in docs/shots/plan2/.
- 2026-11-21: Plan 2 part A merged as PR #17. Part B/C: `scripts/blender/common.py` (shared helpers; the core's export is byte-identical through it), `scripts/blender/monuments.py` (plinths, engraved numbers, inlays, seven mounts, stand-ins for the bake), `components/models/useModel.ts`, `components/nodes/Monument.tsx` (lazy, compile-gated, inlay driven by NodeShell); removed the packet hosts and the pulse bed. Screenshots in docs/shots/plan2b/.
- 2026-11-21: Plan 2 B/C merged as PR #18. Plan 3: glow layer by material over a shared depth texture (`glowLayer.ts`, `ScreenResources.ts`, `screenMaterials.ts`), depth of field (prefilter, gather, tent; `lib/focus.glsl`), exact-integral haze with a 32³ noise texture, shafts masked to their source, soft corners; dust defocuses itself; compact float targets; `perf-audit` variants joined with `+`. Screenshots in docs/shots/plan3/.
- 2026-11-21: Plan 3 merged as PR #19. Plan 4: sound beds per scene with offline measurement (`lib/audio.ts`, `sfx.ts`, `audioRig.ts`, `scripts/sound-check.mjs`), positional cues, fly-in rise and settle, compressor and hidden-tab fade; core drag on a spring (`coreDrag.ts`), rocks drifting from the pointer and pass-by cues (`rockTouch.ts`, by a helper agent), monument tilt, camera spring, dust streaks (helper agent), cursor states, haptics. Screenshots in docs/shots/plan4/.
- 2026-12-04: First-visitor audit (57 placeholders, 3 private-repo 404s, no contact). Plan 5 content: identity, bio, 4 certifications, links, resume PDF (phone left out), lean skills, six projects with problem/solution/results/metrics; Kelvin (team of three, his part credited) and Kernel Log Analyzer replace NIDS and Power Splitter (monuments renamed); UDP AI Transfer held back (credits another student); Smart Router from his local folder; empty fields hidden; GitHub pulse hidden under 10 events; mobile sound button name, hero heading text, skip link; skills graph de-knotted.
- 2026-12-04: Sanjay confirmed UDP AI Transfer is his own project; restored (7 projects), screenshot from its site's Results section (its hero credits another name, so not used).
- 2026-12-04: "Anything missing" pass from resumes and GitHub: Achievements (200+ LeetCode) in About; "More on GitHub" (F.R.I.D.A.Y., FitMart, all repos) in recruiter mode after the projects; hardest problems for Kelvin (LL(1) grammar) and DevPulse (GraphQL, 5 requests); "differently" for DevPulse and CDC; CDC results corrected to its roadmap.
- 2026-12-04: Sanjay saw sparse dust in his Brave: Brave hides the GPU name ("Brave"), detect-gpu fell back to tier 1, so the site ran on low (16k particles, no post) at 60 fps with 0 slow frames. Fix: an unidentified GPU on a desktop starts on high and the slow-frame guard steps down if needed (checked: masked M3 stays high; masked software GPU drops to low within seconds).
- 2026-12-06: Checked the live Vercel site after the Plan 5 merge (new content, 0 placeholders, no console errors, full quality with a hidden GPU name). Sanjay chose to hide the GitHub links of the two private repos (credit-risk-engine, CDC-Placement-mail-Tracker) instead of making them public; restore them in data/projects.ts once the repos are public.
- 2026-12-16: Legibility pass (Sanjay: "in some places the text is not visible"). Found: project, skills, journey and contact copy had no darkening (only About did), so rocks, streaks and the disk ran under the text; skills-graph labels stacked in the centre; unlit journey milestones at 28% opacity; orbit links over the disk on phones. Fix in `app/styles/legibility.css` (side-aware darkening per text column, base-coloured halo on small type, unlit milestones 50%) and `lib/labelDeclutter.ts` (overlapping graph labels fade back, hovered/brighter wins). Stage `suppressHydrationWarning` for data-active on mid-page reloads. Checked at 1024 and 390 in the in-app browser; tsc + lint clean. Not yet measured with `npm run perf`.
- 2026-12-16: Content from the three final resumes (`~/Documents/final resumes`): CDC removed, CI Doctor added as 02/07 (facts from its README, screenshot = frame 3 of its demo.gif, monument files renamed from cdc-mail-tracker), CGPA 8.59, role "AI/ML and software engineering student", Summer 2027 internship line (hero status with accent dot, contact, journey, meta), credit-risk GitHub restored, new metrics for Credit Risk (PSI drift, Render), Kelvin (<1 ms), Smart Router (bandit 0.376 vs 0.346), DevPulse (0 ungrounded claims, 84→98% precision, 600+/200+ tests); skills + Groq, GitHub Actions. Open: /resume.pdf is still the old data-science resume; the new PDFs carry the phone number. CI Doctor has no "what I'd do differently". The envelope node art still reads as mail, not CI.
- 2026-12-19: Recruiter pitch from his new resume (Downloads/R_Sanjay_Resume_AI_ML_GenAI_Engineer.pdf): role, one-liner and bio (OCI GenAI Professional, "model, API and front end"), goal now AI/ML, Generative AI or full-stack; projects reordered to follow the resume; DevPulse renamed DevPulse AI with Tailwind CSS and its dashboard; Credit Risk baseline (0.657) and 15 monotonic features; skills regrouped (21). node_modules had vanished: reinstalled with `npm ci`. tsc + lint clean, checked hero, about, DevPulse and skills in the browser.
- 2026-12-19: Lag pass ("open and check everything, no lag or delay"). Measured the production build: retina frames 6-9 ms (over a 120 Hz frame at the hole), 3 first-visit hitches. CPU profiles showed the main thread waiting on the GPU, not our JS; the legibility CSS was ruled out by A/B. Fixes: canvas DPR cap high 2 -> 1.5, mid 1.5 -> 1.25; Lenis lerp 0.15; camera spring 80/15.2; look-at damping 10. After: 2.6-3.9 ms, p95 <= 7.1, hitches 1 and 0. Visual check of retina crops at 1.5x: sharp.

# MASTER BRIEF: R Sanjay Portfolio ("4D Neural Universe")

You are building my personal portfolio website. Treat it as an Awwwards "Site of the Year" project. It should be jaw-dropping on first load and stand with the best creative developer sites (Bruno Simon, Lusion, Active Theory). Complexity is fine, but **taste beats quantity**. A few unforgettable moments done perfectly matter more than every effect at once. It must stay smooth, fast and usable, and it must NOT look AI-generated or templated.

Before anything else, read `CLAUDE.md` (standing rules), `MEMORY.md` (project memory) and `docs/CONTENT.md` (all my real content).

=====================================================
1. ABOUT ME
=====================================================
The full content lives in `docs/CONTENT.md`. It is the single source of truth. Generate `data/content.ts` from it, and never invent facts or metrics. Where a value is `[ADD]`, keep a visible placeholder.

Summary: R Sanjay, B.Tech CSE at VIT Vellore (graduating May 2028). Aspiring AI Engineer / Data Scientist. Oracle Cloud Infrastructure 2025 Certified Generative AI Professional. 7 projects: Smart Router, Credit Risk Engine, udp_ai_transfer, NIDS, DevPulse, Power Splitter (India Edition), CDC Mail Tracker.

=====================================================
2. CORE CONCEPT: "4D" NEURAL UNIVERSE
=====================================================
The whole site is ONE continuous real-time 3D world. The 4th dimension is time: scroll, mouse movement and clicks change the world, so the visitor travels through it rather than scrolling a page.

Story arc: CHAOS (random noise) → SIGNAL (a neural network forms) → INTELLIGENCE (structured systems = my projects) → SINGULARITY (contact).

No section should feel like a normal web page. Every transition is cinematic, with no hard cuts.

=====================================================
3. SCENES / SECTIONS
=====================================================
0. LOADER: A field of random noise particles. A 0–100 counter shows REAL asset/font/shader-compile progress. At 100% the particles assemble into "R SANJAY", hold, then shatter outward into the universe with a shockwave, a bloom flash and a sound hit (if sound is on). Click-to-skip. Never longer than ~3s on 4G.

1. HERO: A living neural orb made of GPU particles (50k–100k on high tier, scaled down by tier) with curl-noise motion. It reacts to the cursor (repel, ripple, glow trails) and pulses like it is thinking. Huge kinetic typography, "BUILDING INTELLIGENT SYSTEMS", with shader-based letter distortion that follows the mouse. An animated scroll hint.

2. ABOUT: The camera dives INTO the orb, through glowing synapses. The bio decodes from random characters (scramble). The stats counter animates: projects, certifications, tech stack size.

3. PROJECTS (the centrepiece): Each project is a unique celestial node with its own shader material and personality:
   - Smart Router: branching light paths that choose a route
   - Credit Risk Engine: a crystalline structure whose fractures show risk
   - udp_ai_transfer: packets flying between twin nodes, some lost and retransmitted
   - NIDS: scanning radar pulses and intruder blips
   - DevPulse: a heartbeat/commit-pulse waveform
   - Power Splitter: one energy stream splitting into appliance streams
   - CDC Mail Tracker: orbiting envelopes caught by a net
   Scroll flies the camera along a spline from node to node. Hover shows a holographic HUD card (tech stack, one-line summary) with a glitch-in effect. Click triggers a PORTAL transition (screen warp and liquid distortion) into a full project page: description, problem → solution → results, tech used, GitHub/live links. A back transition reverses the portal. Project pages have real URLs (/projects/[slug]) for SEO and sharing.

4. SKILLS: An interactive 3D force-directed graph of my skills (Python, ML, PyTorch/Scikit-learn, LLMs, React, Next.js, Node, Postgres, Docker, AWS/OCI, etc.). It is draggable and physics-based, and connected skills light up together. Clicking a skill highlights the projects that use it.

5. JOURNEY / TIMELINE: Education, certification and projects shown as a beam of light travelling through space, with milestones igniting as it passes.

6. CONTACT: Everything collapses into a black hole/singularity with gravitational lensing (shader). A magnetic "LET'S BUILD SOMETHING" button, social links that orbit the black hole, and a copy-email button with a satisfying micro-interaction.

=====================================================
4. EFFECTS TOOLBOX (NOT A CHECKLIST)
=====================================================
Use these where they serve the story. If two effects compete in the same frame, cut one. If an effect hurts performance, keep the visual idea and find a cheaper technique; never silently drop it.

Rendering / WebGL
- Custom GLSL: noise displacement, fresnel rim, iridescence, liquid/ripple distortion, gravitational lensing
- GPGPU/FBO particle simulation with curl noise
- Post-processing: SELECTIVE bloom (emissive only, never global), depth of field, chromatic aberration, film grain, vignette, subtle glitch on transitions
- Volumetric light / god rays (or a cheap screen-space fake), parallax starfield

Motion
- Scroll-driven camera along spline paths (scroll = time), with Lenis inertial scroll
- GSAP timelines for reveals: nothing just pops in
- Text: split-letter reveals, scramble/decode, kinetic and variable-font animation, a marquee where it fits
- Cinematic transitions (portal, warp, dissolve)

Interaction
- Custom cursor with a fluid trail that distorts the scene under it; cursor states (default / link / project "ENTER" / drag)
- Magnetic buttons and links, 3D hover tilt on cards
- Mouse parallax everywhere; device-orientation parallax on mobile (with an iOS permission prompt)
- Easter egg: typing "sanjay" or the Konami code triggers a hyperspace jump

Sound (OFF by default, visible toggle)
- Ambient space drone plus subtle UI sounds for hover, click and transitions. Tiny files (or Web Audio synthesis). Fade in and out, never abrupt.

=====================================================
5. TECH STACK
=====================================================
- Next.js (App Router) + TypeScript (strict)
- Three.js + React Three Fiber + @react-three/drei + @react-three/postprocessing
- GSAP + ScrollTrigger, Lenis
- Tailwind CSS for overlay UI
- Zustand for scene/app state
- Free deployment on Vercel. No paid services, no paid assets.

=====================================================
6. ART DIRECTION & DESIGN SYSTEM
=====================================================
Restraint and contrast
- 3 SIGNATURE MOMENTS get ~70% of the polish budget: (1) loader shatter → hero, (2) portal into a project, (3) black-hole collapse. Everything else is deliberately quieter so these hit harder.
- Contrast is the effect: silence before loud, darkness before bloom, slow before fast. At least one moment is almost empty, just type on black.

Palette
- Base: near-black (#05060a-ish) with navy depth, and off-white (#EDEBE6-ish) for text.
- ONE primary accent used sparingly (<5% of pixels), plus a hot-white glow for highlights.
- Propose 3 palette options in docs/ART_DIRECTION.md. At least one must NOT be cyan/violet, because that is the most overused "AI futuristic" look. I choose before M2.

Typography
- Display: a distinctive free font from Fontshare or Google Fonts (e.g. Clash Display, Panchang, Boska, Zodiak, or a variable font so weight/width can animate).
- Mono/HUD: JetBrains Mono, Geist Mono or Departure Mono.
- Extreme scale contrast (e.g. ~14vw headlines next to 11px mono labels). Asymmetric editorial grids, not centred stacks.

HUD language
- Thin 1px lines, corner brackets, small coordinate labels (e.g. `NODE_03 // 12.97°N 79.15°E`), subtle scanlines. Used as accents, not wallpaper.

Motion tokens (one system, defined in one file)
- Easings: expo.out for reveals, power4.inOut for camera moves, a custom spring for cursor/magnetic. No default "ease".
- Durations: micro 0.2s, UI 0.6s, scene 1.6–2.4s. Stagger by meaning, not 0.1s everywhere.
- Camera moves have weight: anticipation, overshoot, settle.

BANNED (these read as AI-generated or templated)
- Glassmorphism cards, frosted panels, gradient borders everywhere
- Purple→blue/cyan gradient text, glowing headings, neon outlines on all UI
- Global bloom; everything glowing equally
- Orbitron, Exo, Audiowide, Inter as a display font; emoji icons; generic icon grids
- "Hi, I'm Sanjay, a passionate developer…" copy; buzzwords ("cutting-edge", "seamless", "innovative", "leveraging"); lorem ipsum; fake testimonials; invented metrics
- Skill bars/percentages, 3-column project card grids, centred-everything layouts
- Every element fading up 20px with the same ease and delay

Content & voice
- Copy in a confident, slightly witty first-person voice. Short sentences. Specific over generic.
- Each project page: a real screenshot/video loop slot, a "hardest bug I hit" story, and an honest "what I'd do differently" line (from docs/CONTENT.md; leave a placeholder if missing).
- Personal touches: a handwritten-signature SVG slot, a "currently learning" line, local IST time, and a GitHub activity pulse (build-time fetch from the public API, no keys).

Craft details (what juries notice)
- Custom ::selection colour, a styled or hidden scrollbar, HUD-style focus rings
- Tab title changes when the visitor leaves ("come back to the universe ↺")
- An animated favicon, a designed 404 page ("lost in space"), a console.log greeting for developers
- No FOUT: preload fonts, and the loader waits for fonts plus compiled shaders (renderer.compile)

=====================================================
7. QUALITY RULES (NON-NEGOTIABLE)
=====================================================
- 60fps on a mid-range laptop with an integrated GPU. Detect the GPU tier (detect-gpu / drei PerformanceMonitor) and scale particles, DPR and post-processing automatically.
- Budgets: LCP < 2.5s, initial JS < 250KB gzipped (3D chunks lazy-loaded), loader ≤ ~3s on 4G. Report the measured numbers every milestone.
- RECRUITER MODE: a persistent "SKIP / RECRUITER MODE" toggle gives a clean, fast, readable page (projects, resume, contact) built from the same content.ts. Any visitor can reach the projects within 10 seconds.
- Mobile: simplified but still stunning (fewer particles, lighter post-processing), fully responsive, touch-friendly.
- prefers-reduced-motion: a calm fallback with fades, no camera flights, no flashes.
- No WebGL: a stylish 2D version with all content readable (this can share the recruiter-mode layout).
- Accessibility: real HTML text for all content (not only canvas), semantic landmarks, keyboard navigation through every section and project, visible focus states, alt text, sufficient contrast.
- SEO: metadata, an Open Graph image (generated with next/og), sitemap.xml, robots.txt, JSON-LD Person schema, and per-project pages with their own metadata.
- Architecture: one component per scene, reusable shader/material modules (.glsl files), no file over ~300 lines, all content in data/content.ts.
- Dispose of Three.js geometries, materials, textures and render targets properly. No memory leaks; check with the devtools.

=====================================================
8. HOW TO WORK
=====================================================
1. PLAN FIRST. Write:
   - `docs/PLAN.md`: folder structure, scene architecture, the scroll → camera/time map (with scroll % ranges per scene), shader list, state model, performance strategy per tier, fallbacks, milestones.
   - `docs/ART_DIRECTION.md`: 3 mood words, references with what SPECIFICALLY to learn from each (Lusion: liquid transitions and restraint; Bruno Simon: physical playfulness; Active Theory: camera choreography), 3 palette options, type pairing, motion tokens, and a frame-by-frame storyboard of the full scroll.
   Then STOP and wait for my approval. Write no app code yet.
2. BUILD IN MILESTONES, one per session (or smaller):
   M1: setup, Lenis smooth scroll, camera rail, loader, content.ts, recruiter-mode skeleton
   M2: hero orb + particles + cursor effects
   M3: about scene + text effects
   M4: projects constellation + portal transitions + project pages
   M5: skills graph + timeline
   M6: contact black hole + sound + easter egg
   M7: post-processing polish, performance tuning, mobile / reduced-motion / no-WebGL fallbacks
   M8: SEO, README, Vercel deployment
3. SELF-REVIEW LOOP after every milestone:
   - Run the dev server. Check the console for errors and warnings, and measure FPS.
   - Use Playwright to screenshot each section at 1440, 1280 and 390 widths, and record a short scroll capture.
   - Critique your own screenshots like an Awwwards juror: score Design, Usability, Creativity and Content out of 10, list the 3 weakest things, fix them and re-shoot.
   - Ask of every frame: "Would this look like any other AI-made portfolio?" If yes, redesign it.
   - Use the Three.js devtools to check draw calls, memory and undisposed resources.
4. UPDATE MEMORY.md at the end of every session (see the protocol inside it), then tell me what you built, the measured numbers, and exactly what to check in the browser.
5. If an effect hurts performance, keep the idea and find a cheaper technique. Log the trade-off in MEMORY.md.

Make it unforgettable. People should open the site and say "how is this even a website?", and then easily find my projects and contact me.

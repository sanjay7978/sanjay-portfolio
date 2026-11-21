# CLAUDE.md: Standing rules for this project

R Sanjay's portfolio: a "4D Neural Universe" built as one continuous real-time 3D world (CHAOS → SIGNAL → INTELLIGENCE → SINGULARITY).
The full brief is in `PROMPT.md`. These are the rules that apply in EVERY session.

## Session protocol
1. **Start:** read `MEMORY.md` first, then `docs/PLAN.md` and `docs/ART_DIRECTION.md` (if they exist). Continue from "Next session starts with".
2. **Scope:** work only on the milestone or task named for this session. Don't start the next milestone unasked.
3. **End:** run the self-review loop, update `MEMORY.md`, then report what was built, the measured numbers (FPS, LCP, JS size) and what Sanjay should check in the browser.
4. Don't change an approved decision in MEMORY.md without asking Sanjay.

## Stack
Next.js App Router + TypeScript (strict) · Three.js + R3F + drei + @react-three/postprocessing · GSAP + ScrollTrigger · Lenis · Tailwind · Zustand · Vercel (free only, no paid services or assets).

## Commands
- dev: `npm run dev` (http://localhost:3000)
- build: `npm run build`, then `npm run start` to serve it
- lint/typecheck: `npm run lint && npx tsc --noEmit`
- Force a mode while testing: `/?mode=universe` or `/?mode=plain`
- Performance: `/?stats` shows frame time, draw calls and slow frames; `/?off=asteroids,pebbles,env,post,bloom,front,particles,dust,core,nodes,gas,dof,haze,shafts,touch` switches parts off. Against a production build on port 3210: `npm run perf` (cost per scene with Chrome's frame limit off; `--tier=`, `--dpr=`, `--variants=` with `+` joining parts, `--software`) and `npm run perf:scan` (slow frames over a first-visit scroll; `--off=`). Do not read frame rates from the MCP browsers: they cap at 30 fps.
- Sound (cannot be heard here): `node scripts/sound-check.mjs` (dev server running) renders every scene's bed offline, prints loudness and where the energy sits, and writes `.cache/sound-tour.wav` for a person to listen to; add a layer name (`drone`, `air`, `pressure`, `shimmer`) to hear one alone.
- Hand-made models: `npm run models` rebuilds the machined core and the seven project monuments (`public/models/core-plate.*`, `monument-*`) from `scripts/blender/*.py`; `-- --only=core|monuments` for one, `-- --preview` for renders in `.cache/models/`. Needs Blender (`brew install --cask blender`).
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using an unfamiliar API (see AGENTS.md).

## Architecture rules
- One component per scene in `components/scenes/`. Shaders in `shaders/*.glsl`, reusable materials in `materials/`.
- All content comes from `data/content.ts`, generated from `docs/CONTENT.md`. Never hardcode copy in components. Never invent facts or metrics; keep `[ADD]` placeholders visible.
- Motion tokens (easings, durations) live in ONE file. No default "ease".
- No file over ~300 lines. Split instead.
- Dispose of every geometry, material, texture and render target on unmount.
- Real HTML text for all content. The canvas is decoration plus interaction, never the only carrier of content.

## Taste rules (short version; full list in PROMPT.md §6)
- 3 signature moments get the polish (loader shatter, project portal, black hole). Everything else is quieter.
- Selective bloom only. ONE accent colour, under 5% of pixels.
- BANNED: glassmorphism, gradient text, global glow, Orbitron/Exo/Inter-as-display, emoji icons, skill bars, 3-column card grids, buzzword copy, identical fade-up animations.
- Ask of every frame: "Does this look like any other AI-made portfolio?" If yes, redesign it.

## Non-negotiables
- 60fps on an integrated GPU (tier-scaled), LCP < 2.5s, initial JS < 250KB gzipped.
- Recruiter mode / skip always available; projects reachable within 10s.
- Fallbacks for mobile, prefers-reduced-motion and no-WebGL. Keyboard navigation and visible focus everywhere.
- If an effect is too expensive, keep the idea with a cheaper technique and log it in MEMORY.md. Never drop it silently.

## Verification tools
Use Playwright for screenshots (1440 / 1280 / 390) and scroll captures, the Three.js devtools for draw calls, memory and disposal, and Chrome DevTools/Lighthouse for performance. Fix console errors before reporting a milestone as done.

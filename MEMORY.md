# MEMORY.md: Project memory

> **Protocol for Claude Code:** read this file at the START of every session. At the END of every session, update: Current status, the Milestone checklist, the Decisions log, Performance numbers, Known issues, Sanjay's feedback, Next session starts with, and add one line to the Session log.
> Keep this file under ~250 lines. When the Session log grows long, roll older entries into a one-paragraph summary. Record decisions and their reasons, not code.

---

## Current status
- **Phase:** M1 done (2026-11-14). App scaffolded and running; every scene is a placeholder. Committed and pushed; open as PR #1.
- **Live URL:** [not deployed yet]
- **Repo:** https://github.com/sanjay7978/sanjay-portfolio (private). M1 is PR #1 from `m1-foundation` into `main`; Sanjay merges PRs himself.

## Next session starts with
M2 only: GPGPU particle field (replaces the CPU loader points, HeroScene points and Dust), hero orb with curl noise and cursor forces, custom cursor, headline distortion, loader shatter polish (signature moment 1). Before starting, ask Sanjay for M1 feedback and whether body copy stays in JetBrains Mono.

## Milestone checklist
- [x] M0: PLAN.md + ART_DIRECTION.md approved (palette chosen)
- [x] M1: setup, Lenis, camera rail, loader, content.ts, recruiter-mode skeleton
- [ ] M2: hero orb + particles + cursor effects
- [ ] M3: about scene + text effects
- [ ] M4: projects constellation + portal + project pages
- [ ] M5: skills graph + timeline
- [ ] M6: contact black hole + sound + easter egg
- [ ] M7: post-processing polish, performance, mobile / reduced-motion / no-WebGL
- [ ] M8: SEO, README, Vercel deploy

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
| 2026-11-14 | PLAN.md architecture approved with the palette and type choices: persistent canvas, DOM-first plain mode, single particle system, scroll map | See docs/PLAN.md §1–2 |

| 2026-11-14 | Stages: each section is a tall scroll spacer with a `position: fixed` inner panel shown while its range is active (not `position: sticky`) | The 3% beats are shorter than the viewport, so sticky cannot pin them |
| 2026-11-14 | Server renders plain mode; an inline head script upgrades to universe when WebGL2 exists and the visitor has not opted out | Works with no JS / no WebGL, no flash, LCP comes from HTML |
| 2026-11-14 | Next.js 16.4.6, React 19.3, R3F 9.8, drei 10.7, three 0.187, Tailwind 4.3, GSAP 3.15, Lenis 1.3, Zustand 5.1 | Latest stable at M1 |
| 2026-11-14 | Body copy set in JetBrains Mono (not yet confirmed by Sanjay) | Only two fonts were approved; Clash Display is unreadable at body size |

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

## Cheaper-technique trade-offs (an effect was kept but done more cheaply)
| Effect | Original approach | Cheaper approach used | Visual difference |
|--------|-------------------|-----------------------|-------------------|
| | | | |

## Known issues / TODO
- [ ] Sanjay to fill `[ADD]` items in docs/CONTENT.md (LinkedIn, email, resume, metrics, live links)
- [ ] Every project lacks problem / solution / results / tech / hardest bug / "what I'd do differently"; NIDS has no one-liner. Bio and one-liner missing. M3 and M4 will show placeholders until filled.
- [x] Git repo and private GitHub repo created. Workflow: one branch + PR per milestone, Sanjay merges.

- [ ] About: stats and bio sit over bright particles during the dive; needs the local darkening behind text (M3).
- [ ] Reduced motion: camera jumps between static poses with no cross-fade yet (M7).
- [ ] Plain mode: content is inset further than the top bar at widths above 1320px.
- [ ] Console warning `THREE.Clock deprecated` comes from R3F 9 internals, not our code.
- [ ] Draw calls / disposal not yet checked with the three.js devtools; Lighthouse not run. Do both in M2.
- [ ] Project pages (/projects/[slug]) do not exist yet (M4).

## Sanjay's feedback (likes / dislikes; always respect these)
- (empty)

## Session log (one line per session)
- 2026-11-14: Kit created (PROMPT, CLAUDE, MEMORY, CONTENT). No code yet.
- 2026-11-14: Session 1. Wrote docs/PLAN.md and docs/ART_DIRECTION.md. Palette A Ember and Clash Display + JetBrains Mono approved.
- 2026-11-14: M1. Scaffold, tokens, content.ts, stages + plain mode, Lenis, camera rail, placeholder scenes, loader with real progress (name assembles from particles). Screenshots in docs/shots/m1/.

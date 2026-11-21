# ART_DIRECTION.md: Look, type, motion, storyboard

> Status: **approved 2026-11-14.** Palette A Ember, type Option 1 (Clash Display Variable + JetBrains Mono). Companion: `docs/PLAN.md`.

## 1. Mood words

**Quiet. Gravitational. Exact.**

- *Quiet:* most frames are nearly empty. Black is the main material.
- *Gravitational:* things have mass. The camera, the cursor, the particles and the type all accelerate and settle; nothing snaps.
- *Exact:* thin lines, small labels, real numbers. It should read as an instrument, not a poster.

## 2. References and what to take from each

| Reference | Take this | Leave this |
|---|---|---|
| **Lusion** | Liquid transitions that start from where you clicked. How little is on screen at any time. Type that is small and confident. | Their soft pastel 3D look. |
| **Bruno Simon** | Things respond physically to you. Playfulness as a reward for poking around (our easter egg, the draggable graph, the orb that flinches). | The game framing. This is a journey, not a level. |
| **Active Theory** | Camera choreography: anticipation before a move, weight during it, a settle after. Scenes that hand over to each other with no cut. | Density. They can carry it; a personal site cannot. |

## 3. The three signature moments (about 70% of the polish)

1. **Loader shatter → hero.** Noise tightens into "R SANJAY", holds for a beat of total stillness, then breaks outward. One shockwave ring, one bloom flash under 150ms, then the fragments are pulled back into the orb. The only time the screen is bright.
2. **Portal into a project.** The warp begins at the cursor. The scene stretches like liquid toward the node, colour splits at the edges for a few frames, and the project page is already there when it clears. The return is the exact reverse.
3. **Black-hole collapse.** After three scroll-percent of near-darkness, light starts bending. Everything seen so far (dust, node remnants, the beam) spirals in. The CTA is the last thing left.

**Deliberately quiet:** about, skills, journey, all DOM reveals, the HUD. These get clean, simple motion and no post-processing tricks of their own.

**The almost-empty moment:** 20–23%. One line of type on black, a few drifting particles, nothing else.

## 4. Palette options

Shared by all three: base `#05060A`, navy depth `#0A1020`, text `#EDEBE6`, muted text `#8A8F9C`, hairlines `#EDEBE6` at 14% opacity. The accent stays under 5% of pixels in any frame.

### A. Ember (recommended)
- Accent `#FF5A1F` · hot glow `#FFF1E0`
- Not cyan or violet. Heat fits the story: noise ignites into signal, and an accretion disk is this colour in every real image of one. Orange on near-black with off-white type also looks editorial rather than "AI".
- Risk: can drift toward "fire". Kept in check by using it only on emissive cores and one UI state.

### B. Acid Signal
- Accent `#C8FF2E` · hot glow `#FFFFFF`
- Also not cyan or violet. Oscilloscope and terminal energy; suits the networking projects. The loudest of the three, so it needs the strictest rationing.
- Risk: reads as "hacker" if overused.

### C. Cold Ion
- Accent `#8FE8FF` (desaturated) · hot glow `#FFFFFF`
- The familiar sci-fi answer, toned down. Included so there is a direct comparison; it is the one most likely to look like other AI-themed portfolios.

Whichever is chosen: the accent marks *state* (active node, focus ring, the one live CTA), never decoration. Selection colour is the accent with base-coloured text.

## 5. Type pairing

### Option 1 (recommended): Clash Display Variable + JetBrains Mono
- Clash Display (Fontshare, free): a variable weight axis, so the headline can gain weight as the orb pulses. Tight, tall caps that hold at 14vw.
- JetBrains Mono for HUD labels at 11px, uppercase, wide tracking.

### Option 2: Zodiak + Departure Mono
- Zodiak (Fontshare, free): a sharp serif. A serif headline in deep space is the contrarian choice and the least "tech portfolio" look available.
- Departure Mono: a pixel-grid mono that makes the HUD feel like instrument firmware.

### Rules for either
- Scale: display 14vw / section titles 6vw / body 18px / HUD 11px. Nothing in between.
- Asymmetric 12-column grid. Headlines hang left; HUD labels sit in the corners; body copy occupies 5 columns, never centred.
- Headlines are flat off-white. No gradient, no glow, no outline.
- Body copy maximum 60 characters per line.

## 6. HUD language

- 1px hairlines and corner brackets around the *one* focused thing.
- Labels in mono, e.g. `NODE_03 // 12.97°N 79.15°E`, `T+00:42`, `IST 21:04`, `SCROLL 0.37`. Every label shows a real value (real coordinates of Vellore, real scroll progress, real time).
- Scanlines only inside the HUD card, at very low opacity.
- No panels with fills. The HUD card is lines and text on the scene; legibility comes from a local darkening of the scene behind it, not from a frosted box.

## 7. Motion tokens (the future `lib/motion.ts`)

| Token | Value | Used for |
|---|---|---|
| `ease.reveal` | `expo.out` | text and UI arriving |
| `ease.exit` | `expo.in` | text and UI leaving (faster than arriving) |
| `ease.camera` | `power4.inOut` | camera moves, portal |
| `ease.spring` | custom spring: stiffness 220, damping 18 | cursor, magnetic buttons, tilt |
| `dur.micro` | 0.2s | hover, focus, copy-email tick |
| `dur.ui` | 0.6s | reveals, HUD card |
| `dur.scene` | 1.6–2.4s | portal, shatter, collapse |

- Stagger by meaning: a headline reveals by word (0.08s), a HUD label by character (0.012s), a list by row (0.05s). Never one global stagger.
- Camera moves in three parts: a small counter-move (anticipation, about 8% of the distance), the move, a 2–3% overshoot that settles.
- Different things enter differently: headlines rise through a clip mask, HUD labels scramble in, lines draw from one end, numbers count. Nothing "fades up 20px".

## 8. Storyboard (the whole scroll)

| # | Scroll | On screen | What moves | Deliberately absent |
|---|---|---|---|---|
| 01 | load | Black. Sparse grey noise particles. Bottom-left: `000` counter in mono. Top-right: `SKIP / RECRUITER MODE`. | Particles jitter. Counter climbs with real progress. | Logo, progress bar, any colour |
| 02 | load | Particles pull into "R SANJAY", centre-left. Counter reads `100`. | Convergence, then half a second of total stillness. | Everything else |
| 03 | load | Shatter. One ring expands; flash; fragments streak past the camera. | The only bright frame on the site. Sound hit if enabled. | UI |
| 04 | 0% | Orb, right of centre. Headline "BUILDING / INTELLIGENT / SYSTEMS" stacked hard left at 14vw, overlapping the orb's edge. Role line in mono underneath. Corner labels. | Orb breathes; headline letters bend near the cursor; scroll hint ticks. | Nav bar, buttons, photo |
| 05 | 5% | Same, cursor in the orb. | Particles part around the cursor and leave a short glowing wake. First appearance of the accent, in the orb's core. | |
| 06 | 10–14% | Headline exits upward by line. Camera eases back, then commits toward the orb. | Anticipation, then the dive. | |
| 07 | 14–20% | Inside: thin filaments with pulses travelling along them. Bio at left, 5 columns wide, decoding from random characters. Three stats in mono at right. | Pulses; scramble resolves line by line; numbers count once. | Avatar, icons, skill bars |
| 08 | 20–23% | **Black.** One sentence in display type (the one-liner from CONTENT.md). Three or four drifting particles. | Almost nothing. | Everything. This is the breath. |
| 09 | 23–28% | First node (Smart Router) arrives from depth. Index `01 / 07` top-left. Project name large, one-liner small. | Camera settles with a slight overshoot. Light chooses a branch. | The other six nodes (distant points only) |
| 10 | hover | HUD card beside the node: brackets, tech list, one line, `ENTER`. | Card glitches in over 0.3s; cursor becomes `ENTER`. | Card fill, shadows |
| 11 | click | Portal. | Warp from the cursor; edge colour split; project page resolves. | Hard cut |
| 12 | page | Project page: name huge, problem → solution → results in a narrow column, media slot, "hardest bug", "what I'd do differently", links. Node idles behind, dimmed. | Reveals by section. | Card grid |
| 13 | 28–62% | Nodes 02–07, each with its own behaviour (crystal, packets, radar, waveform, splitter, envelopes). | Same approach / hold / depart rhythm, different personality each time. | Repetition of layout: the text block alternates sides |
| 14 | 62–73% | Skills graph, wide shot. Skill names as mono labels on the nodes. List of linked projects at left. | Graph drifts; drag spins it; a clicked skill and its neighbours light, the rest dim. | Percentages, logos |
| 15 | 73–85% | A single beam crossing the frame diagonally. Milestones as small markers with year labels. | Camera travels with the beam; each marker ignites as the head passes. | Cards, a vertical line with dots |
| 16 | 85–88% | Near-black. Faint dust. | Slow drift. Silence before the loud part. | Text |
| 17 | 88–95% | Stars begin to smear. A dark disc with a thin bright ring grows. | Lensing strengthens; everything spirals in. | UI |
| 18 | 95–100% | Black hole, upper right. "LET'S BUILD / SOMETHING" hard left. Magnetic button, copy-email, three links in slow orbit. IST time, "currently learning", signature, GitHub pulse in the footer strip. | Disk rotates; button pulls toward the cursor; copy-email confirms with a tick. | Contact form |

Mobile uses the same sequence with a stacked layout: display type at 18vw, node above text, HUD card as a bottom sheet made of lines.

## 9. Sound direction

Off by default. When on: a low filtered drone that opens slightly with scroll speed, a soft tick on hover, a short sub hit on the shatter, a reversed swell into the portal, and the drone pitching down into the black hole. All synthesised, all with fades of at least 0.4s.

## 10. Pre-flight check for every frame

Before a frame is accepted, all of these must be "no":
- Is there a frosted or filled panel? A gradient on text? A glow on a heading?
- Is more than one thing glowing? Is the accent over 5% of the frame?
- Is everything centred? Is there a row of three equal cards? A skill bar? An emoji or stock icon?
- Did two things enter with the same motion?
- Does any copy use a banned word, or state something not in `docs/CONTENT.md`?
- Would this frame be at home in any other AI-themed portfolio?

## 11. What I need from Sanjay

1. Palette: **A Ember**, B Acid Signal or C Cold Ion.
2. Type: **Option 1** (Clash Display + JetBrains Mono) or Option 2 (Zodiak + Departure Mono).
3. Anything in the storyboard that feels generic or wrong.

## Addendum (2026-11-15): the physical universe

Approved by Sanjay after M8, with igloo.inc as the reference for realism. The story, scroll map, palette and type stay. What changes is what the world is made of: solid, lit surfaces instead of only points and lines of light.

- **Take from igloo.inc:** scanned surfaces, light with a clear direction, air that thickens with distance, a camera with a lens. **Do not take:** its igloo, ice blocks, layout or copy.
- **Surfaces:** scanned rocks from Poly Haven (CC0), converted by `scripts/build-rocks.mjs` into `public/models/`.
- **Light:** one hard key from the upper right and a faint cool fill, as in open space. Lit rock stays under the bloom threshold; only molten veins exceed it.
- **Accent:** the ember now lives in the veins of the orb's core. Still under 5% of pixels.
- **Scans are open underneath.** Rocks keep that side turned away from the camera rather than tumbling freely.
- **Steps:** M9 lighting, orb core and asteroid field (done). M10 project nodes as solid objects with an environment map (done: steel, glass and anodised plate; reflections from a room built in code). M11 black hole with volume and final polish (done; depth of field left out, see MEMORY.md trade-offs).

## Addendum (2026-11-16): inside a project, and no empty screens

Both asked for by Sanjay.

- **Signature moment 2 is now a flight.** Opening a project moves the camera into its node (2.4 s, field of view swelling through the middle). The node grows and stays on one side of the frame while the page takes the other; on a tall screen the node sits above and the page scrolls up over it. The liquid warp survives only as a brief cover for the page swap. Values live in `enter` in `lib/motion.ts`.
- **Silence is out.** The storyboard's two empty frames are replaced: the beat keeps its line of type but rocks drift through it; the dark is the approach, with the hole visible far off and growing. Every frame of the scroll should have either lit geometry or text; `scripts/gap-audit.mjs` checks this.
- **Journey:** the beam of light runs along a steel rail with a ring at each milestone.
- **Black hole (M13):** the near half of the disk passes in front of the shadow, as in real images. **Dive (M13):** the core breaks into scanned pieces with cooling veins that fly outward, clear of the camera's path. **Asteroids (M13):** no two the same grey; pebbles near the camera's path give parallax; a cool rim light keeps shadow sides readable.

## Addendum (2026-11-21): the machined core

Chosen by Sanjay for Plan 2. The hero's heart is no longer a scanned rock.

- **Form:** a sphere made of six machined plates (a spherized cube) in dark gunmetal. Each plate has two engraved grooves following its edge, four fastener holes and bevelled edges that catch the key light. The cube's corner faces the camera, so the hero shows a three-way seam.
- **Light:** ember light leaks through the seams from a white-hot centre. The centre is warm white, cooling to ember only at its rim, so the accent stays a thin line.
- **Motion:** the plates lock together after the name shatters into the orb. Scrolling into About, they part like a precision instrument opening (front three first, tilting away from the camera's path); the centre shrinks to the point where the synapse filaments begin. Values in `coreMotion` (`lib/motion.ts`).
- **Not copied from igloo.inc:** no ice blocks, no exploding pieces; one instrument opening along its seams.

## Addendum (2026-11-21): the project monuments

Each project's piece now stands on a monument in the same language as the core: dark machined gunmetal, small chamfers that catch the key light, an ember line.

- **Plinth:** a slab under the wide pieces (router, transfer, pulse, splitter), a drum under the compact ones (crystal, radar, mail tracker). An ember inlay runs right round it just below the top edge; it brightens while the visitor is at that project. The project's number is engraved in Clash Display on the front.
- **Mounts:** a post at the router's root; a four-prong setting for the crystal; two transceivers with ember-ringed ports for the packets; a yoke behind the radar dish; graticule plates at the ends of the heartbeat trace; a saddle post under the prism; a spindle through the mail tracker's rings, like an armillary sphere.
- **Grounding:** each plinth carries a baked contact shadow from its piece, so the pieces read as standing on something.
- The animated light (paths, fractures, packets, sweep, trace, streams, envelopes) stays in code, on top.

## Addendum (2026-11-21): air and lens (Plan 3)

- **The air is lit, not grey.** Haze glows around light sources (the core, the project in view, the skills graph, the journey's beam, the hole) and is all but absent in open space, so the base colour stays near black. Its colour is warm white with a little accent, never the accent itself: lit air covers far more than 5% of the frame. Slow noise gives it form; it drifts, except with reduced motion.
- **The camera has a focus.** What it looks at is sharp; near rocks go soft, the far field a little. Inside a project the focus pulls onto the monument, and the monument and its screenshot stay sharp. Glow (particles, node light, dust, the disk) is never blurred by depth of field: dust in front of the lens spreads into soft discs instead. The corners of the frame soften slightly, like a real lens.
- **Light shafts only from a source.** The core in the hero and the disk at the hole stream faint shafts; nothing else does.
- **High and mid tiers only.** The low tier keeps the plain distance fog. Strengths live in `focus`, `haze` and `shafts` in `lib/motion.ts`.

## Addendum (2026-11-21): a world that answers back (Plan 4)

- **Everything large responds to the pointer, quietly.** The core can be turned by hand and swings back on a spring; rocks ease away from the pointer; inside a project the monument turns a few degrees toward the visitor. None of it is a game: small movements, always returning to rest. Reduced motion turns all of it off.
- **Scroll has weight.** The camera runs a little past each stop and settles back; at speed, dust streaks.
- **The cursor says what is possible:** "Drag" on the core, "Enter" on a monument, a thin caret over text to read.
- **Sound is a place, not a soundtrack.** Each scene has its own bed (warm drone, thin air, shimmer, low pressure), close things are heard from their side, and the fly-in has its own rise and close. Off by default. If it is not clearly good to a human ear, the site ships silent.

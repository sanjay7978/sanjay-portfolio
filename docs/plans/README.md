# Plans: matching and beating igloo.inc

Six plans, in the order they should be done. Each one is a separate milestone with its own branch and pull request.

| Plan | What it does | Needs Sanjay | Size |
|---|---|---|---|
| [Plan 1](plan-1-performance.md) | Measure frame rate and make every device smooth. **Done on the M3; device test pending** | A scroll test on his laptop and phone | Small |
| [Plan 2](plan-2-hero-assets.md) | Hand-made hero objects with baked lighting. **Done: the machined core and seven project monuments** | Blender installed; a choice of hero object | Large |
| [Plan 3](plan-3-atmosphere-and-lens.md) | Fog with volume, depth of field, light shafts. **Done on the M3** | Nothing, but depends on Plan 1 | Medium |
| [Plan 4](plan-4-interaction-and-sound.md) | Things that respond to the visitor; real sound design. **Built; the sound is measured but not yet heard** | Listening to the sound | Medium |
| [Plan 5](plan-5-content-and-case-studies.md) | The part igloo does not have: real work, shown deeply | The four missing projects, bio, contact, bug stories | Medium |
| [Plan 6](plan-6-ship-and-submit.md) | Deploy, test on real devices, submit for awards | Vercel account, a domain, real phones | Small |

## Where the site stands against igloo.inc

**Already comparable:** one continuous scroll-driven world, scanned and lit surfaces, a camera that flies into each project, no empty frames, a signature ending.

**Where igloo is still ahead:**
1. **Bespoke models.** Its igloo, ice blocks and terrain were sculpted for it. This site uses free scanned rocks and shapes built in code. This is the largest remaining gap and the hardest to close (Plan 2).
2. **Air and lens.** Its fog has volume and its camera has shallow focus. This site now has lit haze and depth of field (Plan 3), measured only on the M3.
3. **Proven smoothness.** Igloo is tuned on real devices. This site is now measured and fast on an M3 (Plan 1), but not yet on a real phone or a weak laptop.
4. **Sound.** Igloo's audio is designed. This site's is now designed per scene and measured (Plan 4), but no person has listened to it yet.

**Where this site can be better than igloo:**
- **Substance.** Igloo is a brand page with a few sentences. A portfolio can show real, measured work in depth (Plan 5). This is the realistic way to "beat" it: equal craft, far more to read and verify.
- **Access.** Igloo did not load at all in an automated browser and has no fallback. This site has a recruiter mode, reduced motion, keyboard paths and a no-WebGL page. Keep them working through every plan.

## An honest limit
Igloo was made by a studio with 3D artists over months. Plans 1, 3, 4, 5 and 6 are fully achievable here. Plan 2 can get close with Blender and free assets, but a hand-sculpted hero piece at studio quality needs either Sanjay's own modelling time or a 3D artist.

## Rules that apply to every plan
Read `CLAUDE.md`, `MEMORY.md` and `docs/ART_DIRECTION.md` first. One accent colour under 5% of pixels. Nothing invented: content comes from `docs/CONTENT.md` or a project's own README. Dispose of every 3D resource. No file over about 300 lines. Free tools and assets only. No Claude attribution in commits or pull requests.

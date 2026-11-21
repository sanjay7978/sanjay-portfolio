# Plan 2: hand-made hero objects with baked lighting

## Why
This is the largest gap to igloo.inc. Its igloo, ice blocks and ground were sculpted for that site and lit with baked shadows. This site's hero is a free scanned moon rock and its project nodes are shapes built in code. They are lit well, but they are not *designed objects*.

## Goal
Three bespoke objects that carry the story, each sculpted, textured and baked: the **core** (hero), one **monument per project** (seven, sharing a family look), and the **singularity's inner structure** (the ending).

## Decide first (Sanjay)
What is the hero object? Igloo's is an igloo because of its name. Options that fit an AI and data engineer:
- **A machined core:** a split sphere of dark metal with a molten interior. Closest to what exists now.
- **A mind in stone:** a carved block with circuit-like channels that fill with light.
- **A relic:** an instrument, part astrolabe and part processor.
One choice, sketched before modelling.

## Steps
1. **Set up the pipeline.** Install Blender (free). Add `scripts/build-models.mjs`: export glTF from Blender, convert to the site's compact format, compress textures. Document it in the README.
2. **Sculpt the core.** High-detail sculpt, then a low-detail mesh under 25,000 triangles. Bake normal, ambient occlusion and curvature maps from the high-detail version. Bake an emission mask for the molten channels so the existing ember shader (`components/rocks/emberMaterial.ts`) can drive it.
3. **Build the seven monuments.** One base form (a plinth and frame), with a distinct centrepiece per project that carries the current animated idea. Bake ambient occlusion and a lightmap per monument so they have soft contact shadows with no runtime cost.
4. **Ground the scenes.** A baked surface under each monument (a small floating platform), so objects cast soft shadows onto something, as igloo's blocks do onto snow.
5. **Replace the shapes built in code** in `components/nodes/*` with the monuments, keeping each node's animated light layer on top.
6. **Low tier:** the same meshes with flat materials and no lightmaps.

## Files
New `scripts/build-models.mjs`, `public/models/*`, `components/rocks/loadRock.ts` (generalise to any model), `components/nodes/*`, `components/scenes/HeroScene.tsx`, `materials/solid.ts`.

## Needs Sanjay
Blender on this Mac, the choice of hero object, and a decision on who models: Sanjay himself (best for a portfolio, and a skill worth showing), a free asset as a base that is then reworked, or a 3D artist.

## Done when
A visitor who has seen igloo.inc would say the objects here look made for this site.

## Risk
This is the one plan that depends on modelling skill. Budget several sessions for the core alone, and accept a simpler monument family if time runs short. Download weight must stay under about 4 MB for all models.

---

## Status (2026-11-21): part A done (pipeline and the hero core)

Sanjay chose the **machined core**, scripted in Blender by Claude.

- **Pipeline:** Blender 5.3 installed with Homebrew. `scripts/blender/machined_core.py` builds, bevels, unwraps, bakes and exports; `scripts/build-models.mjs` (`npm run models`) runs it and converts the baked map. A run takes under a minute (a few minutes the first time).
- **The core:** one plate (9,355 vertices, 11,880 triangles; 198 KB, plus a 56 KB occlusion map) drawn six times as one instanced draw call, around a molten centre and two gimbal rings. It replaces the scanned rock core (438 KB) and the dive's rock shards.
- **Cost on the M3:** hero 4.5 ms per frame at retina on high (was 4.0 with the rock), 2.0 ms on low. First-visit scroll: no frames over 50 ms in three runs (the core stays hidden until its shaders are compiled).
- Preview render: `docs/shots/plan2/blender-preview.jpg`; site frames in `docs/shots/plan2/`.

## Status (2026-11-21): parts B and C done

- **Monuments** (`scripts/blender/monuments.py`, `components/nodes/Monument.tsx`): one family of machined plinths (slab or drum, engraved number, ember inlay that brightens at the active project) with a mount fitted to each project's piece. They replace the packet hosts and the heartbeat's bed.
- **Grounds:** the plinths are the grounds. Each is baked with stand-ins for its piece, so it carries a soft contact shadow; a separate platform would only repeat it.
- **Weight:** seven meshes of 3,400-9,600 triangles, 71-204 KB each (830 KB in all) plus 6-60 KB occlusion maps, fetched one after another once the hero has settled.
- **Cost on the M3:** a project at retina 3.9 ms per frame on high, 1.4 ms on low; first-visit scroll: no frames over 50 ms.
- Previews: `docs/shots/plan2b/blender-previews.jpg`; site frames in `docs/shots/plan2b/`.

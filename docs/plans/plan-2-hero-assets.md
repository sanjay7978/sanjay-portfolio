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

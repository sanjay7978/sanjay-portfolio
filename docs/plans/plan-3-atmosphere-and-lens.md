# Plan 3: air with volume, and a camera with a lens

## Why
Igloo feels like a place because its air is visible and its camera focuses. This site has fog that only darkens with distance, and everything is equally sharp.

## Depends on
Plan 1. These effects cost frame time, and they belong on the high and mid tiers only.

## Steps
1. **Split the scene into two layers.** Solid things (rocks, monuments, the hole) and glowing things (particles, node light, the disk, dust). Render solids first with a depth texture, then glow on top using the same depth for occlusion. This is the groundwork for everything below, and it is why depth of field was left out earlier: glow does not write depth, so a blur smeared it.
   - `components/canvas/ScreenPass.tsx`: two targets sharing one depth buffer, using camera layers as the black hole's front pass already does (`FRONT_LAYER` in `lib/world.ts`).
   - Tag every additive material's object with the glow layer (`components/nodes/*`, `components/particles/ParticleSystem.ts`, `components/canvas/Dust.tsx`, `components/scenes/JourneyScene.tsx`, `SkillsScene.tsx`, `Infall.tsx`).
2. **Depth of field.** Blur the solid layer by distance from the focus point (the camera rail's look target). Half-resolution blur, mixed by a circle-of-confusion value. Focus pulls as the camera flies into a project.
3. **Volumetric fog.** A cheap screen-space version: accumulate fog along each pixel's depth with a slow 3D noise, tinted slightly warm near light sources. Inside a project, denser, so the monument sits in haze.
4. **Light shafts** from the key light past the hero object and past the black hole's disk: a radial blur of the bright mask, added at low strength.
5. **Subtle lens character:** a slight softening toward the frame edges, replacing the removed colour fringing (which tinted white particles violet).

## Files
`components/canvas/ScreenPass.tsx` (split `ScreenResources` into its own file first; it is near the size limit), `shaders/screen.frag.glsl`, new `shaders/dof.frag.glsl` and `shaders/fog.frag.glsl`, `components/canvas/CameraRail.tsx` (expose focus distance), `lib/motion.ts` (strengths).

## Needs Sanjay
Nothing.

## Done when
Foreground rocks are soft when the camera looks at a monument, haze is visible in every scene, and the high tier still holds 60 frames per second.

## Risk
Blur over thin bright lines can flicker. If the solid and glow split costs more than about 2 ms a frame, keep depth of field for the inside-a-project view only.

## Status (2026-11-21): done

- **Two layers over one depth buffer** (`components/canvas/ScreenResources.ts`, `glowLayer.ts`). The solids draw first and write a depth texture; everything with additive blending (particles, node light, disk, glass, dust) moves onto the glow layer by its material, with no hand tagging, and draws into its own target over the same depth. Lights sit on every layer, so no shader is compiled twice. Dust and the about scene's junction dots became additive to join it.
- **Depth of field** (`shaders/dof-prefilter`, `dof`, `tent`, `lib/focus.glsl`): the solid layer only, after Unity's post-processing stack (prefilter, 22-sample gather that lets a near edge spread over what is behind it, tent filter). It runs at half the size in CSS pixels, so a quarter of the pixels at retina. The focus is the camera's look point, or the node itself once inside a project, where the aperture opens 1.8 times and the sharp band widens so the monument and its screenshot stay sharp. Dust is glow, so it is never blurred; instead each out-of-focus speck spreads into a soft disc in its own shader.
- **Haze** (`shaders/haze.frag.glsl`): worked out exactly along each pixel's ray instead of marching steps, so it has no banding and costs a few texture reads. Up to four light sources at a time (the core, the node in focus, the skills graph, the journey's beam, the hole) light the air around them with a tight falloff; solids cut the glow behind them. A 32³ noise texture built at start-up gives the air form. Warm white with little accent, so the lit air never reads as accent colour; denser inside a project.
- **Light shafts** (`shaders/shafts.frag.glsl`): a radial blur of the bloom's bright pass, only from the source itself (the core in the hero, the disk at the hole). Without that limit the whole particle cloud smeared outward.
- **Lens character:** the corners soften slightly (blur toward the corners for the solids, a small blur for the glow). The colour fringing token is gone.
- **Cost on the M3** (frame limit off): high at retina 3.9-5.5 ms per frame (2.8-4.9 with the new passes off; before Plan 3 about 3.9-4.4); high at 1x 2.5-3.4; mid at 1.5x 1.9-5.0 (noisy). The split alone first cost about 2 ms at retina; both layers now use a 4-byte float format where they are not multisampled, which more than paid for it. The portal fly-in costs 0.5-1 ms more than before. Low tier: none of it.
- **First visit:** no new slow frames. A 60 ms frame at scroll 0.314 shows in every scan, but `main` has it too.
- Frames: `docs/shots/plan3/`, and `before-after.jpg` (left without, right with).

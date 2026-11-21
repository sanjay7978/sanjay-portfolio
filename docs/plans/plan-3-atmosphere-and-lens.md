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

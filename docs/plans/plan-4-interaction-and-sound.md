# Plan 4: a world that answers back, and sound that is designed

## Why
Igloo's scene reacts to the pointer and its sound is part of the experience. Here, the cursor disturbs the hero particles and nodes can be hovered, but most of the world is watched rather than touched. The sound is synthesised in code and neither Sanjay nor the builder has ever listened to it.

## Steps
1. **Listen first.** Sanjay turns the sound on and scrolls the whole page. Keep, fix or remove each layer (drone, hover tick, portal, jump) on that evidence.
2. **Sound design pass** (`lib/audio.ts`), still with no audio files:
   - A bed that changes character per scene instead of one drone: thin air in the corridor, low pressure near the hole.
   - Positional cues: a passing rock or a monument is heard from its side of the frame (stereo panner from its screen position).
   - The fly-in gets its own shape: a rise as the camera enters, a soft close when it stops.
   - Master compressor and a gentle fade whenever the tab is hidden.
3. **Touchable objects.**
   - The hero core turns when dragged and settles back on a spring (`components/scenes/HeroScene.tsx`).
   - Rocks near the pointer drift away slightly and return (`components/scenes/AsteroidField.tsx`).
   - Inside a project, the monument follows the pointer by a few degrees.
4. **Scroll with weight.** A small overshoot and settle on each project stop, and a velocity-based stretch on the dust so speed is felt (`lib/scroll.ts`, `components/canvas/Dust.tsx`).
5. **A custom cursor state per context:** drag on the core, enter on a monument, read inside a project (`components/dom/Cursor.tsx`).
6. **Haptics on phones** where supported: a short tick when a project is entered.

## Files
`lib/audio.ts`, `components/dom/Extras.tsx`, `components/scenes/HeroScene.tsx`, `components/scenes/AsteroidField.tsx`, `components/nodes/NodeShell.tsx`, `components/dom/Cursor.tsx`, `lib/scroll.ts`, `lib/motion.ts`.

## Needs Sanjay
Listening to the sound before and after. Sound stays off by default either way.

## Done when
With sound on, a visitor can tell which scene they are in with their eyes closed, and every large object on screen responds to the pointer in some way.

## Risk
Sound is taste. If it is not clearly good after one pass, ship the site silent rather than with sound that distracts. Reduced motion must switch off the drag springs and overshoot.

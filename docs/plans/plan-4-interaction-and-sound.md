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

## Status (2026-11-21): done; Sanjay kept the sound

- **Sound design** (`lib/audio.ts`, `lib/sfx.ts`, `lib/audioRig.ts`), still with no audio files, and now loaded only when sound is turned on:
  - A bed of four layers mixed per scene (`soundBeds` in `lib/motion.ts`): a warm drone at the hero, thin air (wide noise) in the corridor that rushes louder with scroll speed, a high shimmer at the skills graph, low pressure (a beating sub pair through soft saturation, a rumble and a roar) at the hole. Inside a project the bed goes quiet and muffled.
  - Positional cues: a rock passing close is heard from its side; each monument sounds its own note from its side of the frame as it arrives.
  - The fly-in rises over the whole flight and closes with a soft chord when the camera stops; leaving falls back.
  - A master compressor, and a fade whenever the tab is hidden.
  - Sanjay listened to the offline tour of the beds and chose to keep the sound. `scripts/sound-check.mjs` renders every scene offline. Every scene sits between -17.7 and -22 dB RMS, inside a project -26; peaks stay below -6 dB. Scenes differ in where their energy sits (hero 65% at 150-600 Hz; corridor half at 600 Hz-2.5 kHz and wide; hole 43% below 150 Hz). The first pass had all the drone below 150 Hz, which laptop speakers cannot play: the root moved up to A2, and the hole's sub got harmonics.
- **Touch:** the hero core turns when dragged with the mouse and swings back past rest on a spring (`components/scenes/coreDrag.ts`); rocks drift away from the pointer and return (`rockTouch.ts`, reach measured from each rock's edge); inside a project the monument turns a few degrees toward the pointer, or toward the phone's tilt.
- **Weight:** the camera follows the rail on a spring (damping ratio about 0.6), so it runs a little past each stop and settles; jumps ease as before. Dust streaks along its own motion on screen as the camera moves fast.
- **Cursor:** "Drag" over the core, a closed ring while it is held, "Enter" on a monument (as before), and a thin caret over a project page's text.
- **Haptics:** a 12 ms tick when a project is entered, on phones that support it (not iPhones).
- Reduced motion turns off the drag, the drift, the tilt, the spring and the streaks.
- **Cost on the M3:** unchanged (retina hero 4.8 ms, a project 4.7, inside 6.7). Initial JS 223.6 KB, down slightly: the sound code no longer loads with the page.
- Frames: `docs/shots/plan4/`.

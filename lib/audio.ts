// The sound bed: four layers mixed per scene (soundBeds in lib/motion.ts),
// so a visitor can tell where they are with their eyes closed.
//   drone     a root (A2), fifth and octave through a breathing low-pass: the signal
//   air       two bands of noise, one each side: thin air in the corridor,
//             rushing louder as the visitor scrolls faster
//   pressure  a low pair beating slowly, and a rumble: the black hole
//   shimmer   two high partials, trembling slowly: the skills graph
// The output chain is in lib/audioRig.ts, one-shot sounds in lib/sfx.ts.
// This module is loaded only when the visitor turns sound on.

import { audio, createRig, type Rig, setSoundEnabled as enable } from "./audioRig";
import { sound, soundBeds } from "./motion";
import type { SceneId } from "./ranges";

export { cues, sfx } from "./sfx";

// A2. An octave lower (A1) was all below 150 Hz: laptop and phone speakers cannot play it.
const BASE = 110;
const RATIOS = [1, 1.5, 2];

interface Bed {
  drone: GainNode;
  filter: BiquadFilterNode;
  voices: OscillatorNode[];
  air: GainNode;
  airBands: BiquadFilterNode[];
  pressure: GainNode;
  shimmer: GainNode;
}

let bed: Bed | null = null;

/** A slow oscillation added to `target`. */
function wobble(ctx: BaseAudioContext, hz: number, depth: number, target: AudioParam) {
  const osc = ctx.createOscillator();
  osc.frequency.value = hz;
  const gain = ctx.createGain();
  gain.gain.value = depth;
  osc.connect(gain).connect(target);
  osc.start();
}

function layer(ctx: BaseAudioContext, master: AudioNode) {
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(master);
  return gain;
}

function buildBed({ ctx, master, noise }: Rig): Bed {
  const drone = layer(ctx, master);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = sound.cutoff;
  filter.Q.value = 0.8;
  filter.connect(drone);
  const voices = RATIOS.map((ratio, i) => {
    const osc = ctx.createOscillator();
    osc.type = i === 2 ? "triangle" : "sine";
    osc.frequency.value = BASE * ratio;
    osc.detune.value = [0, 6, -5][i];
    osc.connect(filter);
    osc.start();
    return osc;
  });
  wobble(ctx, 0.07, 70, filter.frequency);

  const air = layer(ctx, master);
  const airBands = [-0.6, 0.6].map((pan, i) => {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 900;
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 2400;
    const swell = ctx.createGain();
    swell.gain.value = 0.6;
    wobble(ctx, i === 0 ? 0.07 : 0.11, 0.35, swell.gain);
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    source.connect(high).connect(low).connect(swell).connect(panner).connect(air);
    source.start(0, i * 0.5);
    return low;
  });

  const pressure = layer(ctx, master);
  // A low pair beating slowly, through soft saturation: small speakers cannot
  // play 36 Hz, but they play its harmonics, and the ear hears the low pitch.
  const drive = ctx.createGain();
  drive.gain.value = 4.5;
  const shaper = ctx.createWaveShaper();
  shaper.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(((i / 1023) * 2 - 1) * 2.5) / Math.tanh(2.5));
  shaper.oversample = "2x";
  const body = ctx.createBiquadFilter();
  body.type = "lowpass";
  body.frequency.value = 420;
  drive.connect(shaper).connect(body).connect(pressure);
  for (const hz of [36, 36.6]) {
    const osc = ctx.createOscillator();
    osc.frequency.value = hz;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    osc.connect(gain).connect(drive);
    osc.start();
  }
  const rumble = ctx.createBufferSource();
  rumble.buffer = noise;
  rumble.loop = true;
  const rumbleBand = ctx.createBiquadFilter();
  rumbleBand.type = "lowpass";
  rumbleBand.frequency.value = 240;
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0.7;
  rumble.connect(rumbleBand).connect(rumbleGain).connect(pressure);
  rumble.start();
  // A slow roar around 220 Hz: the part of the hole a laptop can play.
  const roar = ctx.createBufferSource();
  roar.buffer = noise;
  roar.loop = true;
  const roarBand = ctx.createBiquadFilter();
  roarBand.type = "bandpass";
  roarBand.frequency.value = 220;
  roarBand.Q.value = 1.1;
  const roarGain = ctx.createGain();
  roarGain.gain.value = 14;
  wobble(ctx, 0.23, 6, roarGain.gain);
  roar.connect(roarBand).connect(roarGain).connect(pressure);
  roar.start(0, 0.3);

  const shimmer = layer(ctx, master);
  for (const [ratio, rate] of [
    [8, 0.3],
    [12, 0.45],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.frequency.value = BASE * ratio;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    wobble(ctx, rate, 0.5, gain.gain);
    osc.connect(gain).connect(shimmer);
    osc.start();
  }

  return { drone, filter, voices, air, airBands, pressure, shimmer };
}

/** Moves the bed toward a scene's mix from time `at` on. */
function mixTo(b: Bed, at: number, scene: SceneId, speed: number, inside: number) {
  const mix = soundBeds[scene];
  const room = soundBeds.inside;
  const blend = (key: "drone" | "air" | "pressure" | "shimmer" | "cutoff") =>
    mix[key] + (room[key] - mix[key]) * inside;
  const fast = Math.min(1, speed);
  b.drone.gain.setTargetAtTime(blend("drone") * sound.drone, at, sound.glide);
  b.filter.frequency.setTargetAtTime(blend("cutoff") + fast * sound.cutoffRange, at, 0.25);
  b.voices.forEach((voice, i) => voice.frequency.setTargetAtTime(BASE * mix.pitch * RATIOS[i], at, sound.glide));
  b.air.gain.setTargetAtTime(blend("air") * sound.air * (1 + fast), at, sound.glide * 0.5);
  for (const band of b.airBands) band.frequency.setTargetAtTime(2400 + fast * 3600, at, 0.2);
  b.pressure.gain.setTargetAtTime(blend("pressure") * sound.pressure, at, sound.glide);
  b.shimmer.gain.setTargetAtTime(blend("shimmer") * sound.shimmer, at, sound.glide);
}

/** Turns the sound on or off. The rig and its bed are built on the first "on". */
export function setSoundEnabled(on: boolean) {
  const rig = enable(on);
  if (rig && !bed) bed = buildBed(rig);
}

/**
 * Called every frame while sound is on. `speed` (0..1 and up) opens the
 * filters as the visitor scrolls; `inside` (0..1) is how far into a project
 * the camera is.
 */
export function updateBed(scene: SceneId, speed: number, inside: number) {
  const rig = audio.rig;
  if (rig && bed) mixTo(bed, rig.ctx.currentTime, scene, speed, inside);
}

/**
 * For listening tests (`?debug`): every scene's bed in turn, `seconds` each,
 * then the inside of a project, rendered offline. `solo` keeps one layer.
 */
export function renderTour(seconds = 3, sampleRate = 44100, solo?: "drone" | "air" | "pressure" | "shimmer") {
  const scenes = Object.keys(soundBeds).filter((id) => id !== "inside") as SceneId[];
  const ctx = new OfflineAudioContext(2, Math.round(sampleRate * seconds * (scenes.length + 1)), sampleRate);
  const rig = createRig(ctx);
  rig.master.gain.value = sound.level;
  const tour = buildBed(rig);
  scenes.forEach((scene, i) => mixTo(tour, i * seconds, scene, 0, 0));
  mixTo(tour, scenes.length * seconds, "projects", 0, 1);
  if (solo) {
    for (const key of ["drone", "air", "pressure", "shimmer"] as const) {
      if (key === solo) continue;
      tour[key].gain.cancelScheduledValues(0);
      tour[key].gain.value = 0;
    }
  }
  return ctx.startRendering();
}

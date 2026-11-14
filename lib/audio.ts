// All sound is synthesised with Web Audio: no audio files to download.
// Nothing here runs until the visitor turns sound on (a click, which is the
// user gesture browsers require before audio may start).

import { sound } from "./motion";

interface Rig {
  ctx: AudioContext;
  master: GainNode;
  filter: BiquadFilterNode;
  voices: OscillatorNode[];
  noise: AudioBuffer;
}

let rig: Rig | null = null;
const BASE = 55; // A1

function build(): Rig {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Drone: a root, a fifth and an octave, slightly detuned, through a low-pass.
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = sound.cutoff;
  filter.Q.value = 0.8;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.32;
  filter.connect(droneGain).connect(master);
  const voices = [
    { ratio: 1, type: "sine" as const, detune: 0 },
    { ratio: 1.5, type: "sine" as const, detune: 6 },
    { ratio: 2, type: "triangle" as const, detune: -5 },
  ].map(({ ratio, type, detune }) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = BASE * ratio;
    osc.detune.value = detune;
    osc.connect(filter);
    osc.start();
    return osc;
  });
  // A very slow wobble on the filter, so the drone breathes.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 70;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  return { ctx, master, filter, voices, noise };
}

/** Fade the whole mix in or out. Never abrupt. */
export function setSoundEnabled(on: boolean) {
  if (on && !rig) rig = build();
  if (!rig) return;
  const { ctx, master } = rig;
  if (on) void ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on ? sound.level : 0, ctx.currentTime, on ? sound.fadeIn : sound.fadeOut);
}

/**
 * Called every frame while sound is on. Scrolling opens the drone's filter;
 * nearing the black hole (depth 0..1) pulls its pitch down.
 */
export function updateDrone(speed: number, depth: number) {
  if (!rig) return;
  const { ctx, filter, voices } = rig;
  const now = ctx.currentTime;
  filter.frequency.setTargetAtTime(sound.cutoff + Math.min(1, speed) * sound.cutoffRange, now, 0.25);
  const pitch = BASE * (1 - 0.4 * depth);
  voices[0].frequency.setTargetAtTime(pitch, now, 0.4);
  voices[1].frequency.setTargetAtTime(pitch * 1.5, now, 0.4);
  voices[2].frequency.setTargetAtTime(pitch * 2, now, 0.4);
}

function tone(frequency: number, to: number, seconds: number, level: number) {
  if (!rig) return;
  const { ctx, master } = rig;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + seconds);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(level, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(master);
  osc.start(now);
  osc.stop(now + seconds + 0.05);
}

function sweep(from: number, to: number, seconds: number, level: number) {
  if (!rig) return;
  const { ctx, master, noise } = rig;
  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(from, now);
  band.frequency.exponentialRampToValueAtTime(to, now + seconds);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(level, now + seconds * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  source.connect(band).connect(gain).connect(master);
  source.start(now);
  source.stop(now + seconds + 0.05);
}

export const sfx = {
  hover: () => tone(1250, 1100, 0.05, 0.035),
  click: () => tone(620, 410, 0.09, 0.07),
  /** Into a project: a rising swell. Out of it: the same, falling. */
  portal: (opening: boolean) => (opening ? sweep(180, 2400, 1.1, 0.16) : sweep(2000, 160, 1.1, 0.14)),
  /** The hyperspace jump: a sub hit under a fast swell. */
  jump: () => {
    tone(90, 32, 0.9, 0.5);
    sweep(300, 5000, 0.7, 0.2);
  },
};

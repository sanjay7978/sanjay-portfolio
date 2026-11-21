// One-shot sounds: interface ticks, the fly-in, the jump, and cues placed
// left or right by where their source is on screen. Silent until the rig
// exists (sound turned on).

import { audio } from "./audioRig";

/** A gain envelope: up in `attack` seconds to `level`, then down to silence by `seconds`. */
function envelope(gain: GainNode, now: number, level: number, attack: number, seconds: number) {
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(level, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
}

/** Sends a sound to the master, through a stereo position if one is given. */
function out(node: AudioNode, pan = 0) {
  const rig = audio.rig;
  if (!rig) return;
  if (pan === 0) {
    node.connect(rig.master);
    return;
  }
  const panner = rig.ctx.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  node.connect(panner).connect(rig.master);
}

function tone(frequency: number, to: number, seconds: number, level: number, pan = 0, type: OscillatorType = "sine") {
  const rig = audio.rig;
  if (!rig) return;
  const now = rig.ctx.currentTime;
  const osc = rig.ctx.createOscillator();
  const gain = rig.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + seconds);
  envelope(gain, now, level, 0.008, seconds);
  osc.connect(gain);
  out(gain, pan);
  osc.start(now);
  osc.stop(now + seconds + 0.05);
}

/** Filtered noise whose band moves through `bands` (Hz) over `seconds`; the level peaks at `peak` (0..1 of the way). */
function noiseSweep(bands: number[], seconds: number, level: number, peak: number, pan = 0, q = 1.2) {
  const rig = audio.rig;
  if (!rig) return;
  const { ctx, noise } = rig;
  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = q;
  band.frequency.setValueAtTime(bands[0], now);
  bands.slice(1).forEach((hz, i) => {
    band.frequency.exponentialRampToValueAtTime(hz, now + (seconds * (i + 1)) / (bands.length - 1));
  });
  const gain = ctx.createGain();
  envelope(gain, now, level, seconds * peak, seconds);
  source.connect(band).connect(gain);
  out(gain, pan);
  source.start(now);
  source.stop(now + seconds + 0.05);
}

/** A soft chord with a quick attack and a long fade, through a low-pass: things coming to rest. */
function settleChord(root: number, level: number) {
  const rig = audio.rig;
  if (!rig) return;
  const { ctx } = rig;
  const now = ctx.currentTime;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.setValueAtTime(900, now);
  lowpass.frequency.exponentialRampToValueAtTime(240, now + 1.6);
  const gain = ctx.createGain();
  envelope(gain, now, level, 0.03, 1.8);
  for (const [ratio, type] of [
    [1, "triangle"],
    [1.5, "sine"],
    [2, "sine"],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = root * ratio;
    osc.connect(lowpass);
    osc.start(now);
    osc.stop(now + 1.85);
  }
  lowpass.connect(gain);
  out(gain);
  // A felt, not heard, touch underneath.
  noiseSweep([180, 90], 0.12, level * 0.8, 0.2, 0, 0.7);
}

/** One note per project, from a pentatonic scale, so each monument has its own voice. */
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
let lastPass = 0;

export const sfx = {
  hover: () => tone(1250, 1100, 0.05, 0.035),
  click: () => tone(620, 410, 0.09, 0.07),
  /**
   * The fly-in's shape over its whole flight: air rising with the camera's
   * speed (slow, fast, slow), and a tone climbing a fifth. Leaving, the same
   * falls back.
   */
  fly: (opening: boolean, seconds: number) => {
    const up = [160, 420, 2200, 3200];
    noiseSweep(opening ? up : [...up].reverse(), seconds, 0.13, 0.55);
    tone(opening ? 110 : 165, opening ? 165 : 110, seconds, 0.05, 0, "triangle");
  },
  /** The camera has stopped: inside a project, a soft chord; back outside, a lower, quieter one. */
  settle: (opening: boolean) => settleChord(opening ? 110 : 82.41, opening ? 0.09 : 0.06),
  /** The hyperspace jump: a sub hit under a fast swell. */
  jump: () => {
    tone(90, 32, 0.9, 0.5);
    noiseSweep([300, 5000], 0.7, 0.2, 0.6, 0, 1.4);
  },
  /** A project's monument comes into view, heard from its side of the frame. */
  node: (index: number, pan: number) => {
    const hz = SCALE[index % SCALE.length];
    tone(hz, hz * 0.995, 1.4, 0.03, pan);
    tone(hz * 2, hz * 1.99, 0.8, 0.012, pan);
  },
};

/** Positional cues from the 3D world: `pan` -1 (left) to 1 (right), `level` 0..1. */
export const cues = {
  /** A rock passing close to the camera: a soft rush from its side. */
  pass(pan: number, level: number) {
    const rig = audio.rig;
    if (!rig || level <= 0) return;
    const now = rig.ctx.currentTime;
    if (now - lastPass < 0.22) return;
    lastPass = now;
    noiseSweep([260, 900, 320], 0.62, 0.09 * Math.min(1, level), 0.4, pan, 0.9);
  },
};

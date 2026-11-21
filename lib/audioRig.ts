// All sound is synthesised with Web Audio: no audio files to download.
// Nothing here runs until the visitor turns sound on (a click, which is the
// user gesture browsers require before audio may start). The bed (lib/audio.ts)
// is loaded only then; the 3D layer holds only lib/sfx.ts, for its cues.

import { sound } from "./motion";

export interface Rig {
  ctx: BaseAudioContext;
  /** Everything ends here, then passes a gentle compressor, so no layer or cue can spike. */
  master: GainNode;
  /** One second of white noise, shared by every noisy sound. */
  noise: AudioBuffer;
}

export const audio = { rig: null as Rig | null, on: false };

/** The output chain on any context: master gain, compressor, speakers (or an offline render). */
export function createRig(ctx: BaseAudioContext): Rig {
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 14;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.012;
  compressor.release.value = 0.3;
  compressor.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(compressor);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return { ctx, master, noise };
}

/** Fades the whole mix to where it should be: on and visible, or silent. Never abrupt. */
function applyLevel() {
  const rig = audio.rig;
  if (!rig) return;
  const audible = audio.on && !document.hidden;
  const { ctx, master } = rig;
  if (audible && ctx instanceof AudioContext) void ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(audible ? sound.level : 0, ctx.currentTime, audible ? sound.fadeIn : sound.fadeOut);
}

/** Turns the sound on or off. The rig is built on the first "on". Returns it, if there is one. */
export function setSoundEnabled(on: boolean): Rig | null {
  audio.on = on;
  if (on && !audio.rig) {
    audio.rig = createRig(new AudioContext());
    // A hidden tab fades out rather than playing on unseen.
    document.addEventListener("visibilitychange", applyLevel);
  }
  applyLevel();
  return audio.rig;
}

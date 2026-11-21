// Motion tokens. Every easing and duration on the site comes from this file.

/** GSAP ease names. */
export const ease = {
  reveal: "expo.out",
  exit: "expo.in",
  camera: "power4.inOut",
} as const;

/** The same curves for CSS transitions. */
export const cssEase = {
  reveal: "cubic-bezier(0.16, 1, 0.3, 1)",
  exit: "cubic-bezier(0.7, 0, 0.84, 0)",
  camera: "cubic-bezier(0.76, 0, 0.24, 1)",
} as const;

/** Durations in seconds. */
export const dur = {
  micro: 0.2,
  ui: 0.6,
  sceneMin: 1.6,
  sceneMax: 2.4,
} as const;

/** Spring for cursor and magnetic elements (used from M2). */
export const spring = { stiffness: 220, damping: 18 } as const;

/** Exponential damping rates (per second) for frame-rate independent smoothing. */
export const damp = {
  camera: 4.5,
  pointer: 3,
} as const;

/** Inertial scroll. */
export const scroll = { lerp: 0.09 } as const;

/** Loader timing in seconds. The cap keeps the loader under ~3s on slow links. */
export const loader = {
  minFill: 1.1,
  hold: 0.45,
  cap: 3,
} as const;

/** Signature moment 1: the name breaks outward, then is pulled into the orb. */
export const shatter = {
  nameAttract: 16,
  noiseCurl: 0.18,
  burst: 9,
  burstDecay: 5,
  flashDecay: 14,
  pullDelay: 0.35,
  pullRamp: 1.25,
  ring: 1.2,
} as const;

/** About: text decoding and the stat counters, in seconds. */
export const scramble = {
  duration: 1.2,
  count: 1.6,
} as const;

/** Hero headline: letters lose weight near the cursor (variable font axis). */
export const headline = {
  weight: 600,
  minWeight: 240,
  radius: 300,
  follow: 9,
} as const;

/** The settled orb. */
export const orb = {
  attract: 2.2,
  curl: 0.16,
  pulse: 0.025,
  /** Seconds after the shatter over which the orb gains its structure. */
  formDelay: 0.6,
  formRamp: 1.8,
} as const;

export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export const dampFactor = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** The machined core: its plates lock together after the shatter and part as the camera dives in. */
export const coreMotion = {
  /** Radians per second about the line to the camera. */
  spin: 0.07,
  /** How far out (in core radii) the plates start before locking together, and their tilt. */
  assembleReach: 0.9,
  assembleSwing: 0.35,
  /** How far they travel and tilt as the core opens. */
  openReach: 2.3,
  openSwing: 0.75,
  /** Delay between plates, and for the three facing away, as shares of the dive. */
  stagger: 0.07,
  backDelay: 0.16,
  /** Share of the dive each plate takes to open. */
  openSpan: 0.5,
} as const;

/** Entering a project: the camera flies into the node and stays there. */
export const enter = {
  /** Seconds for the whole flight. */
  duration: 2.4,
  /** How close the camera ends, landscape and portrait. */
  distance: 2.3,
  distancePortrait: 3.6,
  /** The node grows as it takes over the frame. */
  nodeScale: 1.7,
  /** The camera aims beside the node, so the page has the other side. */
  aimAside: 1.0,
  aimBelowPortrait: 1.1,
  /** Field of view: widens through the middle of the flight, settles a little wide. */
  fovSwell: 13,
  fovInside: 5,
  /** How much of the old liquid warp is left; it only covers the page swap now. */
  warp: 0.35,
  /** Darkening of the frame while inside: under the page, and beside it. */
  dimPage: 0.88,
  dimNode: 0.1,
} as const;

/** Post-processing strengths (high and mid tiers). */
export const post = {
  /** Only values brighter than this bloom; ordinary content stays below it. */
  bloomThreshold: 0.9,
  bloom: 0.85,
  vignette: 0.42,
  /** In display-colour units: about one part in fifty. */
  grain: 0.02,
  /** Off. Even a trace fringes white particles violet, which is off-palette.
   *  Colour splitting is kept for the portal, where it lasts a few frames. */
  chroma: 0,
} as const;

/** Sound: fades are time constants in seconds; cutoff values are in Hz. */
export const sound = {
  level: 0.5,
  fadeIn: 0.5,
  fadeOut: 0.25,
  cutoff: 240,
  cutoffRange: 900,
} as const;

/** Magnetic elements: how close the mouse must be (px) and how far they follow. */
export const magnet = { radius: 320, pull: 0.16 } as const;

/** HUD card: glitch-in duration in seconds. */
export const hud = { glitch: 0.32 } as const;

export const motionCssVars: Record<string, string> = {
  "--dur-glitch": `${hud.glitch}s`,
  "--ease-reveal": cssEase.reveal,
  "--ease-exit": cssEase.exit,
  "--ease-camera": cssEase.camera,
  "--dur-micro": `${dur.micro}s`,
  "--dur-ui": `${dur.ui}s`,
  "--dur-scene": `${dur.sceneMin}s`,
};

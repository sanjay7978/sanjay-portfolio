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

export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export const dampFactor = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export const motionCssVars: Record<string, string> = {
  "--ease-reveal": cssEase.reveal,
  "--ease-exit": cssEase.exit,
  "--ease-camera": cssEase.camera,
  "--dur-micro": `${dur.micro}s`,
  "--dur-ui": `${dur.ui}s`,
  "--dur-scene": `${dur.sceneMin}s`,
};

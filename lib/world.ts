// Where things are in the 3D world, and the camera rail through it.
// Pure data (no three.js import) so it can be read from anywhere.

import { projects } from "@/data/content";
import { PROJECT_HOLD, projectRange, rangeOf } from "./ranges";

export type Vec3 = [number, number, number];
export interface RailKey {
  t: number;
  pos: Vec3;
  look: Vec3;
}

export const PROJECT_COUNT = projects.length;

export const ORB: Vec3 = [0, 0, 0];
/** Landscape: the camera sits left of the orb so the orb reads right of centre. */
export const HERO_OFFSET_X = -2.55;
/** Landscape: the camera sits low, so the orb rises into the gap above the headline's second line. */
export const HERO_OFFSET_Y = -0.5;
export const HERO_DISTANCE = { landscape: 6.5, portrait: 9.5 } as const;
export const HERO_OFFSET_Y_PORTRAIT = -0.9;
export const ORB_RADIUS = 1.7;
/** The solid rock at the heart of the orb. */
export const CORE_RADIUS = 1.1;
const FOV = 45;

export interface HeroLayout {
  portrait: boolean;
  /** Centre of the view on the z=0 plane, from the rail's first camera pose. */
  centreX: number;
  centreY: number;
  viewWidth: number;
  viewHeight: number;
  /** Where the loader spells the name, and how wide. */
  nameX: number;
  nameWidth: number;
}

export function heroLayout(aspect: number): HeroLayout {
  const portrait = aspect < 1;
  const distance = portrait ? HERO_DISTANCE.portrait : HERO_DISTANCE.landscape;
  const viewHeight = 2 * distance * Math.tan((FOV * Math.PI) / 360);
  const viewWidth = viewHeight * aspect;
  const centreX = portrait ? 0 : HERO_OFFSET_X;
  return {
    portrait,
    centreX,
    centreY: portrait ? HERO_OFFSET_Y_PORTRAIT : HERO_OFFSET_Y,
    viewWidth,
    viewHeight,
    nameX: centreX - (portrait ? 0 : viewWidth * 0.12),
    nameWidth: viewWidth * (portrait ? 0.84 : 0.56),
  };
}

export const SKILLS_CENTER: Vec3 = [0, 0, -76];
export const BEAM_FROM: Vec3 = [-5, -1, -86];
export const BEAM_TO: Vec3 = [5, 1.2, -116];
export const HOLE: Vec3 = [1.6, 0.5, -140];
/**
 * Camera layer for things drawn a second time after the lens: the near half
 * of the disk, which crosses in front of the hole's shadow.
 */
export const FRONT_LAYER = 2;
/**
 * Camera layer for everything that adds light (additive blending): drawn in
 * its own pass over the solid world, so depth of field blurs the solids and
 * leaves the light sharp. `components/canvas/glowLayer.ts` moves objects
 * here by their material.
 */
export const GLOW_LAYER = 3;
/** The black hole and its accretion disk. */
export const HOLE_RADIUS = 1.2;
export const DISK = { inner: 1.9, outer: 4.4, tilt: 0.3 } as const;
/** Social links circle the hole on this orbit. */
export const LINK_ORBIT = { radius: 2.7, portraitRadius: 1.5, tilt: 1.05, speed: 0.12 } as const;

/** Nodes alternate right/left so the text can alternate the other way. */
export function nodePosition(index: number): Vec3 {
  const side = index % 2 === 0 ? 1 : -1;
  return [side * 2.3, Math.sin(index * 1.7) * 0.7, -14 - index * 8];
}

/**
 * Camera keyframes. In portrait the subject sits in the upper half of the
 * frame (text goes below it) instead of off to one side.
 */
export function buildRail(portrait: boolean): RailKey[] {
  const heroZ = portrait ? HERO_DISTANCE.portrait : HERO_DISTANCE.landscape;
  const heroX = portrait ? 0 : HERO_OFFSET_X;
  const heroY = portrait ? HERO_OFFSET_Y_PORTRAIT : HERO_OFFSET_Y;
  const keys: RailKey[] = [
    { t: 0, pos: [heroX, heroY, heroZ], look: [heroX, heroY, 0] },
    { t: 0.07, pos: [heroX + 0.3, heroY + 0.15, heroZ - 0.3], look: [heroX, heroY, 0] },
    // anticipation: pull back before the dive
    { t: 0.11, pos: [heroX * 0.6, heroY * 0.6 + 0.1, heroZ + 0.9], look: [heroX * 0.5, heroY * 0.5, 0] },
    { t: 0.2, pos: [0, 0, 0.3], look: [0, 0, -6] },
    { t: 0.23, pos: [0, 0, -5], look: [0, 0, -14] },
  ];

  for (let i = 0; i < PROJECT_COUNT; i++) {
    const [x, y, z] = nodePosition(i);
    const side = Math.sign(x);
    const { start, end } = projectRange(i, PROJECT_COUNT);
    const width = end - start;
    const cx = portrait ? x : x - side * 1.7;
    const cy = portrait ? y - 0.9 : y;
    const dist = portrait ? 7.5 : 5.2;
    keys.push(
      { t: start + PROJECT_HOLD.from * width, pos: [cx, cy + 0.25, z + dist], look: [cx, cy, z] },
      {
        t: start + PROJECT_HOLD.to * width,
        pos: [cx + side * 0.25, cy + 0.15, z + dist - 0.35],
        look: [cx, cy, z],
      },
    );
  }

  const skills = rangeOf("skills");
  const [gx, gy, sz] = SKILLS_CENTER;
  // The camera aims beside the graph, so the graph sits clear of the list:
  // to the right on a wide screen, in the upper part on a tall one.
  const sx = portrait ? gx : gx - 1.5;
  const sy = portrait ? gy - 2.9 : gy;
  const skillsDist = portrait ? 15 : 8.5;
  keys.push(
    { t: skills.start, pos: [sx - 2.6, sy + 1.2, sz + skillsDist], look: [sx, sy, sz] },
    { t: (skills.start + skills.end) / 2, pos: [sx, sy + 0.6, sz + skillsDist + 0.5], look: [sx, sy, sz] },
    { t: skills.end, pos: [sx + 2.6, sy + 0.4, sz + skillsDist - 1], look: [sx, sy, sz] },
    { t: 0.76, pos: [-3.5, 0.2, -82], look: [-2, -0.5, -92] },
    { t: 0.85, pos: [3.2, 1.6, -108], look: [5, 1.2, -116] },
    { t: 0.88, pos: [2.5, 0.8, -119], look: HOLE },
  );

  const [hx, hy, hz] = HOLE;
  // The camera aims below and to the left of the hole, so the hole sits in
  // the upper right and the headline keeps the lower left.
  const lookX = portrait ? hx : hx - 3.3;
  const lookY = portrait ? hy - 1.9 : hy - 1.2;
  const holeDist = portrait ? 14 : 12;
  keys.push(
    { t: 0.95, pos: [lookX + 0.1, lookY + 0.4, hz + holeDist], look: [lookX, lookY, hz] },
    { t: 1, pos: [lookX, lookY + 0.35, hz + holeDist - 1.5], look: [lookX, lookY, hz] },
  );
  return keys;
}

/** Map scroll progress to the uniform parameter of a curve through the keys. */
export function railParam(keys: RailKey[], progress: number): number {
  const last = keys.length - 1;
  if (progress <= keys[0].t) return 0;
  if (progress >= keys[last].t) return 1;
  let i = 0;
  while (i < last - 1 && progress > keys[i + 1].t) i++;
  const local = (progress - keys[i].t) / (keys[i + 1].t - keys[i].t);
  return (i + local) / last;
}

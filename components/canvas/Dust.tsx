"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Points,
  type ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { fxState } from "@/lib/effects";
import { focus, streak } from "@/lib/motion";
import { isOff } from "@/lib/perf";
import { useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { HOLE } from "@/lib/world";

const COUNT = { high: 2400, mid: 1800, low: 900 };

// Round, soft specks. They fade out close to the lens (a speck against the
// glass would fill the frame) and into the distance, like the fog. Dust is
// glow, so depth of field never blurs it: out of focus, each speck spreads
// into a soft disc itself and dims as it spreads, as dust in front of a
// real lens does. Same blur rule as shaders/lib/focus.glsl, in pixels.
// Travel stretches each speck into a streak: the speck is projected where it
// was uStreak seconds ago (p + v * time, v the camera velocity) and the sprite
// is centred on the midpoint of that screen segment, so it holds a capsule.
const VERTEX = `
uniform float uScale;
uniform float uFocus;
uniform vec2 uAperture;  // pixels of blur per unit of (distance - focus) / distance: in front, behind
uniform float uBand;
uniform float uMaxBlur;  // pixels
uniform vec3 uVelocity;  // camera velocity, world units per second
uniform float uStreak;   // seconds of travel to draw, 0 for none
uniform vec2 uBuffer;    // drawing buffer size, pixels
uniform float uMaxStreak; // pixels
varying float vAlpha;
varying float vSoft;
varying vec2 vDir;       // screen direction of the streak, y up
varying float vBase;     // the speck's own size, pixels
varying float vLen;      // streak length, pixels
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float depth = -mv.z;
  float sharp = clamp(0.022 * uScale / max(depth, 0.1), 1.0, 5.0);
  float off = depth - uFocus;
  float outside = max(abs(off) - uBand * uFocus, 0.0) / max(depth, 0.1);
  float blur = min(outside * (off < 0.0 ? uAperture.x : uAperture.y), uMaxBlur);
  float base = sharp + blur;
  vec4 clip = projectionMatrix * mv;
  float len = 0.0;
  vec2 dir = vec2(1.0, 0.0);
  if (uStreak > 0.0) {
    vec4 clip1 = projectionMatrix * (modelViewMatrix * vec4(position + uVelocity * uStreak, 1.0));
    if (clip1.w > 0.05 && clip.w > 0.05) {
      vec2 delta = (clip1.xy / clip1.w - clip.xy / clip.w) * 0.5 * uBuffer;
      float raw = length(delta);
      len = min(min(raw, uMaxStreak), 96.0 - base);
      if (len < 0.5) len = 0.0;
      else {
        dir = delta / raw;
        // Centre the sprite on the middle of the streak.
        clip.xy += dir * (len * 0.5) / (0.5 * uBuffer) * clip.w;
      }
    }
  }
  float size = base + len;
  vSoft = blur / base;
  float keep = len > 0.0 ? max(0.25, 3.14159 * base / (3.14159 * base + 4.0 * len)) : 1.0;
  vAlpha = smoothstep(0.8, 2.6, depth) * (1.0 - smoothstep(8.0, 34.0, depth)) * sharp / base * keep;
  vDir = dir;
  vBase = base;
  vLen = len;
  gl_PointSize = size;
  gl_Position = clip;
}`;
const FRAGMENT = `
uniform vec3 uColor;
varying float vAlpha;
varying float vSoft;
varying vec2 vDir;
varying float vBase;
varying float vLen;
void main() {
  float d;
  if (vLen > 0.0) {
    // Capsule: distance to the streak's segment, in units of the speck's size.
    vec2 p = (gl_PointCoord - 0.5) * vec2(1.0, -1.0) * (vBase + vLen);
    float along = dot(p, vDir);
    float across = p.x * vDir.y - p.y * vDir.x;
    d = length(vec2(max(abs(along) - 0.5 * vLen, 0.0), across)) / vBase;
  } else {
    d = length(gl_PointCoord - 0.5);
  }
  float a = (1.0 - smoothstep(mix(0.3, 0.1, vSoft), 0.5, d)) * vAlpha * 0.55;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor, a);
}`;

/** Sparse dust along the whole corridor, so travel reads as travel. */
export function Dust() {
  const tier = useApp((s) => s.tier);
  const ref = useRef<Points>(null);

  const geometry = useMemo(() => {
    const count = COUNT[tier];
    const positions = new Float32Array(count * 3);
    const depth = Math.abs(HOLE[2]) + 30;
    // Deterministic pseudo-random so the field is the same on every visit.
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 30;
      positions[i * 3 + 1] = (rand() - 0.5) * 18;
      positions[i * 3 + 2] = 8 - rand() * depth;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    return g;
  }, [tier]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  const uniforms = useMemo(
    () => ({
      uScale: { value: 450 },
      uColor: { value: new Color(palette.text) },
      uFocus: { value: 6.5 },
      uAperture: { value: new Vector2() },
      uBand: { value: focus.band },
      uMaxBlur: { value: 0 },
      uVelocity: { value: new Vector3() },
      uStreak: { value: 0 },
      uBuffer: { value: new Vector2(1, 1) },
      uMaxStreak: { value: 0 },
    }),
    [],
  );

  useFrame((frame) => {
    const points = ref.current;
    if (!points) return;
    const app = useApp.getState();
    points.visible = app.loader.done;
    const u = (points.material as ShaderMaterial).uniforms;
    const height = frame.gl.domElement.height;
    // Same size rule as three's own points: world size times half the buffer height.
    u.uScale.value = height / 2;
    // Blur only where the screen pass has depth of field.
    const blur = app.tier === "low" || isOff("post") || isOff("dof") ? 0 : focus.maxBlur * height * fxState.aperture;
    u.uFocus.value = fxState.focus;
    u.uBand.value = fxState.band;
    u.uAperture.value.set(focus.near * blur, focus.far * blur);
    u.uMaxBlur.value = focus.maxBlur * height;
    const v = fxState.velocity;
    const moving = !app.reducedMotion && v.x * v.x + v.y * v.y + v.z * v.z > 0.01;
    u.uStreak.value = moving ? streak.time : 0;
    u.uVelocity.value.set(v.x, v.y, v.z);
    u.uBuffer.value.set(frame.gl.domElement.width, height);
    u.uMaxStreak.value = streak.max * frame.gl.getPixelRatio();
  });

  return (
    <points ref={ref} geometry={geometry} visible={false}>
      <shaderMaterial
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

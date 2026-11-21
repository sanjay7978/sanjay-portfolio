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
} from "three";
import { fxState } from "@/lib/effects";
import { focus } from "@/lib/motion";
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
const VERTEX = `
uniform float uScale;
uniform float uFocus;
uniform vec2 uAperture;  // pixels of blur per unit of (distance - focus) / distance: in front, behind
uniform float uBand;
uniform float uMaxBlur;  // pixels
varying float vAlpha;
varying float vSoft;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float depth = -mv.z;
  float sharp = clamp(0.022 * uScale / max(depth, 0.1), 1.0, 5.0);
  float off = depth - uFocus;
  float outside = max(abs(off) - uBand * uFocus, 0.0) / max(depth, 0.1);
  float blur = min(outside * (off < 0.0 ? uAperture.x : uAperture.y), uMaxBlur);
  float size = sharp + blur;
  vSoft = blur / size;
  vAlpha = smoothstep(0.8, 2.6, depth) * (1.0 - smoothstep(8.0, 34.0, depth)) * sharp / size;
  gl_PointSize = size;
  gl_Position = projectionMatrix * mv;
}`;
const FRAGMENT = `
uniform vec3 uColor;
varying float vAlpha;
varying float vSoft;
void main() {
  float d = length(gl_PointCoord - 0.5);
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

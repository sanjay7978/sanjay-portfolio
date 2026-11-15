"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, type Points, type ShaderMaterial } from "three";
import { useApp } from "@/lib/store";
import { palette } from "@/lib/tokens";
import { HOLE } from "@/lib/world";

const COUNT = { high: 2400, mid: 1800, low: 900 };

// Round, soft specks. They fade out close to the lens (a speck against the
// glass would fill the frame) and into the distance, like the fog.
const VERTEX = `
uniform float uScale;
varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float depth = -mv.z;
  vAlpha = smoothstep(0.8, 2.6, depth) * (1.0 - smoothstep(8.0, 34.0, depth));
  gl_PointSize = clamp(0.022 * uScale / max(depth, 0.1), 1.0, 5.0);
  gl_Position = projectionMatrix * mv;
}`;
const FRAGMENT = `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = (1.0 - smoothstep(0.3, 0.5, d)) * vAlpha * 0.55;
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
  const uniforms = useMemo(() => ({ uScale: { value: 450 }, uColor: { value: new Color(palette.text) } }), []);

  useFrame((frame) => {
    const points = ref.current;
    if (!points) return;
    points.visible = useApp.getState().loader.done;
    // Same size rule as three's own points: world size times half the buffer height.
    (points.material as ShaderMaterial).uniforms.uScale.value = frame.gl.domElement.height / 2;
  });

  return (
    <points ref={ref} geometry={geometry} visible={false}>
      <shaderMaterial vertexShader={VERTEX} fragmentShader={FRAGMENT} uniforms={uniforms} transparent depthWrite={false} />
    </points>
  );
}

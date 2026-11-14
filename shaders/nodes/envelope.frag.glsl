// An envelope drawn as lines: the outline and the flap.
varying vec2 vUv;
varying vec3 vTint;

void main() {
  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y) * 0.7);
  float outline = 1.0 - smoothstep(0.0, 0.035, edge);
  float flapLine = 1.0 - 0.55 * (1.0 - abs(vUv.x - 0.5) * 2.0);
  float flap = 1.0 - smoothstep(0.0, 0.03, abs(vUv.y - flapLine));
  float ink = clamp(outline + flap, 0.0, 1.0);
  if (ink < 0.01) discard;
  gl_FragColor = vec4(vTint * ink, ink);
}

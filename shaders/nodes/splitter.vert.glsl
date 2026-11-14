// Power Splitter: one stream of energy divides into five appliance streams.
uniform float uTime;
uniform float uPx;
uniform float uSize;

attribute float aSeed;

varying float vAlpha;
varying float vHot;
varying float vAccent;

float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  float t = fract(uTime * 0.15 + aSeed * 31.0);
  float branch = floor(h(aSeed * 9.7) * 5.0);
  float side = (branch - 2.0) / 2.0; // -1..1

  float x = mix(-1.7, 1.7, t);
  float split = smoothstep(-0.35, 0.95, x);
  vec2 jitter = vec2(h(aSeed * 3.1), h(aSeed * 4.3)) - 0.5;
  float spread = mix(0.2, 0.045, split);
  vec3 p = vec3(
    x,
    side * 0.85 * split + jitter.x * spread,
    sin(side * 2.3) * 0.5 * split + jitter.y * spread
  );

  // Each appliance draws a different share.
  float load = 0.3 + 0.7 * h(branch + 1.0);
  float ends = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.92, t);
  vAlpha = mix(0.75, load, split) * ends;
  vHot = (1.0 - split) * 0.7;
  // One stream is the one being measured.
  vAccent = split * (1.0 - step(0.5, abs(branch - 3.0)));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPx / max(0.1, -mv.z) * (0.6 + 0.8 * h(aSeed * 2.2));
}

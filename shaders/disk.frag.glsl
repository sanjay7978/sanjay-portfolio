// The accretion disk's gas: a thin sheet of sheared streaks under the
// particles. Inner orbits turn faster, so the streaks wind into spirals.
// Prepended at build time with lib/noise.glsl.
uniform float uTime;
uniform float uMix;      // 0..1 as the disk forms
uniform float uLayer;    // -1, 0, 1: which sheet of the stack this is
uniform vec2 uRange;     // inner, outer radius
uniform vec3 uAccent;
uniform vec3 uGlow;

uniform float uFrontOnly; // 1 in the pass that redraws the near half over the hole
uniform float uHoleViewZ;

varying vec2 vPlane;     // position in the disk's plane
varying float vViewZ;

void main() {
  if (uFrontOnly > 0.5 && vViewZ < uHoleViewZ) discard;
  float radius = length(vPlane);
  float span = (radius - uRange.x) / (uRange.y - uRange.x);
  if (span < 0.0 || span > 1.0) discard;
  float angle = atan(vPlane.y, vPlane.x);

  // Kepler shear: angular speed falls with radius^1.5.
  float turn = angle + uTime * 0.9 * pow(uRange.x / radius, 1.5) + uLayer * 0.7;
  vec2 swirl = vec2(cos(turn), sin(turn));
  float streaks = snoise(vec3(swirl * radius * 1.3, radius * 2.6 + uLayer * 3.0));
  // Fine detail on the middle sheet only: the outer two are faint, and noise is the costly part.
  float fine = uLayer == 0.0 ? snoise(vec3(swirl * radius * 4.5, radius * 9.0 - uLayer * 5.0)) : 0.0;
  float gas = smoothstep(-0.35, 0.9, streaks * 0.7 + fine * 0.3);

  // Dense and white-hot at the inner edge, thin and ember-coloured outside.
  float heat = pow(1.0 - span, 2.2);
  float body = (0.1 + 0.9 * heat) * smoothstep(0.0, 0.05, span) * smoothstep(1.0, 0.55, span);
  // The side turning toward the camera is brighter (relativistic beaming).
  float beam = 1.0 + 0.55 * cos(angle - 2.4);

  vec3 color = mix(uAccent, uGlow, clamp(heat * 1.4, 0.0, 1.0));
  float layer = uLayer == 0.0 ? 1.0 : 0.45;
  // The inner edge is written above 1.0 so it blooms.
  gl_FragColor = vec4(color * (0.5 + 2.2 * heat), gas * body * beam * uMix * layer * 0.55);
}

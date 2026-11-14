// The one full-screen pass. It does three jobs, all by bending where each
// pixel samples the rendered scene:
//   1. Portal: the frame swells like liquid out of the node that was entered.
//   2. Black hole: gravitational lensing around the hole in the contact scene.
//   3. Hyperspace: radial streaks for the easter egg.
// Prepended at build time with lib/noise.glsl.
uniform sampler2D tScene;
uniform float uAspect;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uGlow;

uniform vec2 uOrigin;    // portal: node position in uv space
uniform float uWarp;     // portal: 0..1..0 over the transition
uniform float uDim;      // portal: 0..1, stays at 1 while a project page is open

uniform vec2 uHole;      // black hole centre in uv space
uniform float uHoleSize; // its radius, in units of screen height
uniform float uLens;     // lensing strength 0..1

uniform float uHyper;    // hyperspace 0..1..0

varying vec2 vUv;

const float BEND = 0.75;

vec3 sampleScene(vec2 uv) {
  // Outside the frame there is only darkness.
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return mix(uBase, texture2D(tScene, clamp(uv, 0.0, 1.0)).rgb, inside.x * inside.y);
}

// Light passing the hole is deflected by an amount that falls off with
// distance, so a pixel at radius r shows the scene from a smaller radius.
// Close in, that radius goes negative: the far side appears, wrapped around.
vec2 lens(vec2 uv) {
  if (uLens < 0.001) return uv;
  vec2 d = uv - uHole;
  d.x *= uAspect;
  float r = max(length(d), 0.0001);
  float source = r - BEND * uLens * uHoleSize * uHoleSize / r;
  vec2 o = (d / r) * source;
  o.x /= uAspect;
  return uHole + o;
}

vec2 warp(vec2 uv, float strength) {
  vec2 d = uv - uOrigin;
  d.x *= uAspect;
  float r = length(d);
  // Liquid wobble, then a swirl and a swell that both fade with distance.
  d += vec2(snoise(vec3(uv * 3.0, uTime * 0.5)), snoise(vec3(uv * 3.0 + 7.0, uTime * 0.5))) * 0.06 * strength;
  float angle = strength * 1.5 * exp(-r * 2.0);
  float c = cos(angle);
  float s = sin(angle);
  d = vec2(c * d.x - s * d.y, s * d.x + c * d.y);
  // Magnify around the node: the frame swells out of it, as if falling in.
  d /= 1.0 + strength * 3.2 * exp(-r * 1.1);
  d.x /= uAspect;
  return uOrigin + d;
}

void main() {
  vec2 uv = lens(vUv);
  vec3 color;

  if (uHyper > 0.001) {
    // Streaks: average the scene along the line toward the centre.
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float f = 1.0 - uHyper * 0.42 * float(i) / 11.0;
      sum += sampleScene(vec2(0.5) + (uv - 0.5) * f);
    }
    color = sum / 12.0 * (1.0 + uHyper * 2.2);
  } else if (uWarp > 0.001) {
    // Each channel is pulled slightly differently: colour splits at the edges.
    color.r = sampleScene(warp(uv, uWarp)).r;
    color.g = sampleScene(warp(uv, uWarp * 1.05)).g;
    color.b = sampleScene(warp(uv, uWarp * 1.1)).b;
  } else {
    color = sampleScene(uv);
  }

  if (uLens > 0.001) {
    // Photon ring: a thin bright line at the edge of the hole's shadow.
    vec2 d = vUv - uHole;
    d.x *= uAspect;
    float shadow = uHoleSize * 0.5 * (1.0 + sqrt(1.0 + 4.0 * BEND * uLens));
    float r = length(d);
    // Inside the shadow no light escapes; without this the lens would show
    // a small mirrored copy of the scene there.
    color = mix(color, vec3(0.0), uLens * (1.0 - smoothstep(shadow * 0.94, shadow, r)));
    float ring = exp(-pow((r - shadow) / (uHoleSize * 0.045), 2.0));
    color += uGlow * ring * uLens * 0.8;
  }

  color = mix(color, uBase, uDim * 0.8);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}

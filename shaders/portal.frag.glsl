// Portal transition: the whole frame swells like liquid out of the node
// that was entered, with a brief colour split, then left dimmed behind the
// project page. Prepended at build time with lib/noise.glsl.
uniform sampler2D tScene;
uniform vec2 uOrigin;   // node position in uv space
uniform float uAspect;
uniform float uWarp;    // 0..1..0 over the transition
uniform float uDim;     // 0..1, stays at 1 while a project page is open
uniform float uTime;
uniform vec3 uBase;

varying vec2 vUv;

vec3 sampleScene(vec2 uv) {
  // Outside the frame there is only darkness.
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return mix(uBase, texture2D(tScene, clamp(uv, 0.0, 1.0)).rgb, inside.x * inside.y);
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
  vec3 color;
  if (uWarp > 0.001) {
    // Each channel is pulled slightly differently: colour splits at the edges.
    color.r = sampleScene(warp(vUv, uWarp)).r;
    color.g = sampleScene(warp(vUv, uWarp * 1.05)).g;
    color.b = sampleScene(warp(vUv, uWarp * 1.1)).b;
  } else {
    color = texture2D(tScene, vUv).rgb;
  }
  color = mix(color, uBase, uDim * 0.8);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}

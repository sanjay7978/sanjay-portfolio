// The final full-screen pass. It composes the frame from its layers: the
// solids (sharp, or blurred where they are out of focus), the glow drawn
// over them, the lit haze and the light shafts. It bends where each pixel
// samples that frame:
//   1. Portal: the frame swells like liquid out of the node that was entered.
//   2. Black hole: gravitational lensing around the hole in the contact scene.
//   3. Hyperspace: radial streaks for the easter egg.
// and then finishes the image: bloom, vignette, film grain.
// Prepended at build time with <packing>, lib/noise.glsl and lib/focus.glsl.
uniform sampler2D tScene;  // the solids (everything, when the glow is not drawn apart)
uniform sampler2D tGlow;   // the glow layer
uniform float uGlowOn;
uniform sampler2D tDepth;
uniform sampler2D tDof;    // the solids blurred by depth of field (reduced size)
uniform float uDofOn;
uniform float uMaxBlur;
uniform vec2 uTexel;       // one full-size texel
uniform sampler2D tHaze;   // lit air (reduced size)
uniform float uHazeOn;
uniform sampler2D tShafts; // light shafts (quarter size)
uniform float uShafts;
uniform float uAspect;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uGlow;

uniform vec2 uOrigin;    // portal: node position in uv space
uniform float uWarp;     // portal: 0..1..0 over the transition
uniform float uDim;      // portal: 0..1, stays at 1 while a project page is open
uniform vec2 uDimDir;    // portal: which way the node lies in the frame
uniform vec2 uDimRange;  // portal: darkening under the page, and over the node

uniform vec2 uHole;      // black hole centre in uv space
uniform float uHoleSize; // its radius, in units of screen height
uniform float uLens;     // lensing strength 0..1

uniform float uHyper;    // hyperspace 0..1..0

uniform sampler2D tFront; // the disk's near half, drawn without the lens
uniform float uFront;
uniform sampler2D tBloom; // blurred highlights (quarter size)
uniform float uBloom;
uniform float uVignette;
uniform float uGrain;
uniform float uGrainSeed; // changes every frame, unless motion is reduced

varying vec2 vUv;

const float BEND = 0.75;

// The glow layer stays sharp, except toward the frame's corners, where the
// lens softens everything a little.
vec3 glowAt(vec2 uv) {
  vec3 glow = texture2D(tGlow, uv).rgb;
  float edge = uDofOn * edgeAmount(uv, uAspect);
  if (edge > 0.01) {
    vec2 o = uTexel * (0.5 + edge);
    vec3 soft = texture2D(tGlow, uv + vec2(o.x, o.y)).rgb + texture2D(tGlow, uv + vec2(-o.x, o.y)).rgb
              + texture2D(tGlow, uv + vec2(o.x, -o.y)).rgb + texture2D(tGlow, uv + vec2(-o.x, -o.y)).rgb;
    glow = mix(glow, soft * 0.25, edge);
  }
  return glow;
}

// One pixel of the composed frame, before any bending.
vec3 layers(vec2 uv) {
  vec3 color = texture2D(tScene, uv).rgb;
  if (uDofOn > 0.5) {
    // Behind the focus the pixel's own blur decides; in front of it, the blur
    // pass says how far a near edge reaches over it.
    float coc = focusCoc(texture2D(tDepth, uv).x, uv, uAspect) * uMaxBlur;
    float far = smoothstep(uTexel.y * 2.0, uTexel.y * 4.0, coc);
    vec4 dof = texture2D(tDof, uv);
    color = mix(color, dof.rgb, far + dof.a - far * dof.a);
  }
  if (uGlowOn > 0.5) color += glowAt(uv);
  if (uHazeOn > 0.5) color += texture2D(tHaze, uv).rgb;
  return color;
}

vec3 sampleScene(vec2 uv) {
  // Outside the frame there is only darkness.
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return mix(uBase, layers(clamp(uv, 0.0, 1.0)), inside.x * inside.y);
}

// The layers without blur or haze: for the hyperspace streaks, which smear
// the frame anyway and would otherwise compose it twelve times over.
vec3 sampleSharp(vec2 uv) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  vec2 c = clamp(uv, 0.0, 1.0);
  return mix(uBase, texture2D(tScene, c).rgb + texture2D(tGlow, c).rgb * uGlowOn, inside.x * inside.y);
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
      sum += sampleSharp(vec2(0.5) + (uv - 0.5) * f);
    }
    // The composed frame hands over to the streaks as they begin.
    color = mix(sampleScene(uv), sum / 12.0 * (1.0 + uHyper * 2.2), smoothstep(0.0, 0.15, uHyper));
  } else if (uWarp > 0.001) {
    // Each channel is pulled slightly differently: colour splits at the edges.
    color.r = sampleScene(warp(uv, uWarp)).r;
    color.g = sampleScene(warp(uv, uWarp * 1.05)).g;
    color.b = sampleScene(warp(uv, uWarp * 1.1)).b;
  } else {
    color = sampleScene(uv);
  }

  color += texture2D(tBloom, clamp(uv, 0.0, 1.0)).rgb * uBloom;
  if (uShafts > 0.001) color += texture2D(tShafts, clamp(uv, 0.0, 1.0)).rgb * uShafts;

  if (uLens > 0.001) {
    // Photon ring: a thin bright line at the edge of the hole's shadow.
    vec2 d = vUv - uHole;
    d.x *= uAspect;
    float shadow = uHoleSize * 0.5 * (1.0 + sqrt(1.0 + 4.0 * BEND * uLens));
    float r = length(d);
    // Inside the shadow no light escapes; without this the lens would show
    // a small mirrored copy of the scene there.
    color = mix(color, vec3(0.0), uLens * (1.0 - smoothstep(shadow * 0.94, shadow, r)));
    // The near half of the disk passes in front of the shadow. It is added
    // only inside the shadow: outside it the lensed disk is already there.
    color += texture2D(tFront, vUv).rgb * uFront * uLens * (1.0 - smoothstep(shadow * 0.9, shadow * 1.03, r));
    float ring = exp(-pow((r - shadow) / (uHoleSize * 0.045), 2.0));
    color += uGlow * ring * uLens * 0.8;
  }

  // Inside a project the frame darkens under the page and stays clear over the node.
  float nodeSide = smoothstep(0.38, 0.72, dot(vUv - 0.5, uDimDir) + 0.5);
  color = mix(color, uBase, uDim * mix(uDimRange.x, uDimRange.y, nodeSide));

  // Vignette: the frame falls off toward its corners.
  vec2 fromCentre = (vUv - 0.5) * vec2(min(uAspect, 1.8) / 1.8, 1.0);
  color *= 1.0 - uVignette * smoothstep(0.32, 0.95, length(fromCentre) * 1.35);

  gl_FragColor = vec4(max(color, 0.0), 1.0);
  #include <colorspace_fragment>

  // Film grain, added after conversion to display colour. Added before, it
  // would be clipped at black and lift the shadows to grey.
  float noise = fract(sin(dot(gl_FragCoord.xy + uGrainSeed, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor.rgb += noise * uGrain;
}

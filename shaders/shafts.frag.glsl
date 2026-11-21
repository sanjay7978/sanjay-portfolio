// Light shafts, at quarter size: the bloom's bright pass averaged along the
// line toward the light source, fading with each step, so bright light
// streams outward past whatever blocks it. Only light from the source
// itself (within uRadius of its centre) streams: without that, every bright
// particle in the frame would smear outward.
uniform sampler2D tInput;
uniform vec2 uCenter;   // the source, in uv space
uniform float uRadius;  // the source's size on screen, share of the frame height
uniform float uAspect;
uniform float uDecay;   // weight kept per step
uniform float uSpread;  // share of the way to the source covered

varying vec2 vUv;

const int SAMPLES = 24;

void main() {
  vec2 step = (vUv - uCenter) * uSpread / float(SAMPLES);
  vec2 uv = vUv;
  vec3 sum = vec3(0.0);
  float weight = 1.0;
  float total = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    float from = length((uv - uCenter) * vec2(uAspect, 1.0));
    sum += texture2D(tInput, uv).rgb * weight * (1.0 - smoothstep(uRadius * 0.6, uRadius, from));
    total += weight;
    weight *= uDecay;
    uv -= step;
  }
  gl_FragColor = vec4(sum / total, 1.0);
}

// Bloom, two jobs in one shader (uMode):
//   0 = bright pass: keep only what is brighter than uThreshold, shrinking
//       the frame to a quarter of its size as it goes.
//   1 = blur along uDirection (run horizontally, then vertically).
// "Selective" comes from the scene itself: only deliberately hot things
// (dense particles, pulses, the accent marks) are written above 1.0.
uniform sampler2D tInput;
uniform sampler2D tGlow; // bright pass only: the glow layer, drawn apart from the solids
uniform float uGlowOn;
uniform vec2 uTexel;     // size of one input texel
uniform vec2 uDirection; // blur axis, in texels
uniform float uThreshold;
uniform float uMode;

varying vec2 vUv;

vec3 frame(vec2 uv) {
  return texture2D(tInput, uv).rgb + texture2D(tGlow, uv).rgb * uGlowOn;
}

void main() {
  if (uMode < 0.5) {
    vec3 c = frame(vUv + uTexel * vec2(-1.0, -1.0))
           + frame(vUv + uTexel * vec2(1.0, -1.0))
           + frame(vUv + uTexel * vec2(-1.0, 1.0))
           + frame(vUv + uTexel * vec2(1.0, 1.0));
    c *= 0.25;
    float peak = max(c.r, max(c.g, c.b));
    // Soft knee, and a ceiling so one very hot pixel cannot flood the frame.
    float keep = clamp(peak - uThreshold, 0.0, 4.0) / max(peak, 0.0001);
    gl_FragColor = vec4(c * keep, 1.0);
    return;
  }
  // 9-tap Gaussian.
  vec2 step = uDirection * uTexel;
  vec3 sum = texture2D(tInput, vUv).rgb * 0.227027;
  sum += (texture2D(tInput, vUv + step * 1.3846).rgb + texture2D(tInput, vUv - step * 1.3846).rgb) * 0.316216;
  sum += (texture2D(tInput, vUv + step * 3.2308).rgb + texture2D(tInput, vUv - step * 3.2308).rgb) * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}

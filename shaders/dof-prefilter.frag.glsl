// Depth of field, step 1 of 3: the solid layer at half its size in CSS
// pixels (a quarter at retina), with each pixel's circle of confusion in alpha. After Unity's post-processing
// stack: colours are weighted by blur and by inverse brightness, so a lone
// bright pixel cannot flicker through the blur, and the four pixels keep
// the strongest blur among them, so a near edge is not lost.
// Prepended at build time with <packing> and lib/focus.glsl.
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform vec2 uTexel;     // one full-size texel
uniform vec2 uOffset;    // a quarter of one output texel: the centres of the four parts of the block it covers
uniform float uMaxBlur;  // largest blur radius, share of the frame height
uniform float uAspect;

varying vec2 vUv;

void main() {
  vec2 o = uOffset;
  vec2 uv0 = vUv + vec2(-o.x, -o.y);
  vec2 uv1 = vUv + vec2(o.x, -o.y);
  vec2 uv2 = vUv + vec2(-o.x, o.y);
  vec2 uv3 = vUv + vec2(o.x, o.y);
  vec3 c0 = texture2D(tScene, uv0).rgb;
  vec3 c1 = texture2D(tScene, uv1).rgb;
  vec3 c2 = texture2D(tScene, uv2).rgb;
  vec3 c3 = texture2D(tScene, uv3).rgb;
  float k0 = focusCoc(texture2D(tDepth, uv0).x, uv0, uAspect);
  float k1 = focusCoc(texture2D(tDepth, uv1).x, uv1, uAspect);
  float k2 = focusCoc(texture2D(tDepth, uv2).x, uv2, uAspect);
  float k3 = focusCoc(texture2D(tDepth, uv3).x, uv3, uAspect);
  float w0 = abs(k0) / (max(c0.r, max(c0.g, c0.b)) + 1.0);
  float w1 = abs(k1) / (max(c1.r, max(c1.g, c1.b)) + 1.0);
  float w2 = abs(k2) / (max(c2.r, max(c2.g, c2.b)) + 1.0);
  float w3 = abs(k3) / (max(c3.r, max(c3.g, c3.b)) + 1.0);
  vec3 color = (c0 * w0 + c1 * w1 + c2 * w2 + c3 * w3) / max(w0 + w1 + w2 + w3, 1e-5);
  float lo = min(min(k0, k1), min(k2, k3));
  float hi = max(max(k0, k1), max(k2, k3));
  float coc = -lo > hi ? lo : hi;
  // Sharp pixels are left out: the final pass shows the original there.
  color *= smoothstep(0.0, uTexel.y * 2.0, abs(coc) * uMaxBlur);
  gl_FragColor = vec4(color, coc);
}

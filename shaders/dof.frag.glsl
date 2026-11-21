// Depth of field, step 2 of 3: gathers 22 samples over a disc at the reduced size.
// Behind the focus, a sample may only spread as far as this pixel's own
// blur allows, so the background never bleeds over a sharp subject; in
// front of it, a sample spreads by its own blur, so a near rock's soft edge
// reaches over whatever lies behind it. Alpha says how much of the near
// blur covers this pixel.
uniform sampler2D tInput;   // the prefiltered layer
uniform vec2 uKernel[22];   // a unit disc, centre first
uniform float uMaxBlur;
uniform float uAspect;
uniform vec2 uTexel;        // one texel of the input

varying vec2 vUv;

const int SAMPLES = 22;

void main() {
  float coc0 = texture2D(tInput, vUv).a * uMaxBlur;
  float margin = uTexel.y * 2.0;
  vec4 back = vec4(0.0);
  vec4 front = vec4(0.0);
  for (int i = 0; i < SAMPLES; i++) {
    vec2 disc = uKernel[i] * uMaxBlur;
    float dist = length(disc);
    vec4 s = texture2D(tInput, vUv + vec2(disc.x / uAspect, disc.y));
    float coc = s.a * uMaxBlur;
    float backCoc = max(min(coc0, coc), 0.0);
    float frontCoc = max(-coc, 0.0);
    back += vec4(s.rgb, 1.0) * clamp((backCoc - dist + margin) / margin, 0.0, 1.0);
    front += vec4(s.rgb, 1.0) * clamp((frontCoc - dist + margin) / margin, 0.0, 1.0) * step(uTexel.y, frontCoc);
  }
  back.rgb /= back.a + (back.a == 0.0 ? 1.0 : 0.0);
  front.rgb /= front.a + (front.a == 0.0 ? 1.0 : 0.0);
  float cover = clamp(front.a * 3.14159265 / float(SAMPLES), 0.0, 1.0);
  gl_FragColor = vec4(mix(back.rgb, front.rgb, cover), cover);
}

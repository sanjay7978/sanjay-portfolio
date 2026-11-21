// Depth of field, step 3 of 3: a 3x3 tent filter in four bilinear taps, at the depth-of-field pass's own
// size: smooths the gaps between the gather's samples before the final pass
// stretches the blur to full size.
uniform sampler2D tInput;
uniform vec2 uTexel;  // one texel of the input

varying vec2 vUv;

void main() {
  vec2 o = uTexel * 0.5;
  gl_FragColor = (texture2D(tInput, vUv + vec2(-o.x, -o.y)) + texture2D(tInput, vUv + vec2(o.x, -o.y))
                + texture2D(tInput, vUv + vec2(-o.x, o.y)) + texture2D(tInput, vUv + vec2(o.x, o.y))) * 0.25;
}

uniform vec3 uColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float disc = 1.0 - smoothstep(0.3, 0.5, d);
  if (disc * vAlpha < 0.01) discard;
  gl_FragColor = vec4(uColor, disc * vAlpha);
}

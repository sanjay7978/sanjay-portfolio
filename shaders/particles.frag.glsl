uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uGlow;
uniform float uFlash;

varying float vAlpha;
varying float vEnergy;
varying float vPulse;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float disc = 1.0 - smoothstep(0.25, 0.5, d);
  float energy = clamp(vEnergy * 1.4, 0.0, 1.0);
  // The accent appears only where the cursor has just disturbed the field.
  vec3 color = mix(uColor, uAccent, energy);
  color = mix(color, uGlow, clamp(uFlash + vPulse, 0.0, 1.0));
  float alpha = disc * vAlpha * (0.68 + 0.32 * energy + uFlash);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
}

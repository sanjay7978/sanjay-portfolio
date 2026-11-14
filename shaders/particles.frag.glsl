uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uGlow;
uniform float uFlash;

varying float vAlpha;
varying float vEnergy;
varying float vPulse;
varying float vHeat;
varying float vDisk;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float disc = 1.0 - smoothstep(0.25, 0.5, d);
  float energy = clamp(vEnergy * 1.4, 0.0, 1.0);
  // The accent appears only where the cursor has just disturbed the field.
  vec3 color = mix(uColor, uAccent, energy);
  color = mix(color, uGlow, clamp(uFlash + vPulse, 0.0, 1.0));
  // The disk runs from ember at its edge to white-hot at the hole.
  color = mix(color, mix(uAccent, uGlow, vHeat * vHeat), vDisk * (0.35 + 0.65 * vHeat));
  // The cursor's wake, filament pulses, the shatter flash and the inner
  // disk are written above 1.0: that is what blooms.
  color *= 1.0 + energy * 0.9 + vPulse * 1.3 + clamp(uFlash, 0.0, 1.0) * 1.6 + vHeat * vDisk * 0.7;
  float alpha = disc * vAlpha * (0.68 + 0.32 * energy + uFlash);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
}

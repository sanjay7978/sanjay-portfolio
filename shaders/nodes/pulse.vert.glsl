// DevPulse: a heartbeat trace. position.x runs along the trace, position.z
// separates the rows, aRow offsets and scales each one.
uniform float uTime;

attribute float aRow;

varying float vAlpha;
varying float vHot;
varying float vAccent;

float bump(float f, float centre, float width) {
  float d = (f - centre) / width;
  return exp(-d * d);
}

// One cardiac cycle: small wave, sharp spike with dips either side, recovery.
float ecg(float u) {
  float f = fract(u);
  return bump(f, 0.5, 0.016) - 0.25 * bump(f, 0.465, 0.018) - 0.32 * bump(f, 0.54, 0.02)
       + 0.11 * bump(f, 0.3, 0.05) + 0.17 * bump(f, 0.72, 0.07);
}

void main() {
  float u = position.x * 0.85 - uTime * 0.55 + aRow * 0.37;
  float beat = ecg(u);
  float gain = 1.0 - aRow * 0.28;
  vec3 p = vec3(position.x, beat * 0.95 * gain, position.z);

  float ends = smoothstep(-1.7, -1.0, position.x) * smoothstep(1.7, 1.35, position.x);
  vAlpha = ends * (0.3 + 0.7 * abs(beat)) * gain;
  vHot = clamp(abs(beat) * 1.4, 0.0, 1.0);
  // The front row's spike is the live reading.
  vAccent = (1.0 - step(0.5, aRow)) * smoothstep(0.55, 0.95, beat);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}

// DevPulse: a heartbeat trace. position.x runs along the trace, position.z
// separates the rows, aRow offsets and scales each one.
uniform float uTime;
uniform float uDays[30];   // real activity per day, 0..1, oldest first
uniform float uHasDays;    // 1 once the real data has arrived
uniform float uLastDay;    // index of the most recent active day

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
  // The front row is real: one spike per day of the last thirty, as tall as
  // that day was busy. Until the data arrives it is a heartbeat like the others.
  float front = (1.0 - step(0.5, aRow)) * uHasDays;
  float day = clamp((position.x + 1.7) / 3.4 * 30.0, 0.0, 29.999);
  int index = int(floor(day));
  float within = fract(day);
  float busy = uDays[index];
  float spike = (bump(within, 0.5, 0.13) - 0.28 * bump(within, 0.27, 0.07) - 0.28 * bump(within, 0.73, 0.07)) * busy;
  // A reading head sweeps along the month.
  float head = exp(-abs(fract(uTime * 0.12) * 30.0 - day) * 0.8);
  beat = mix(beat, spike * (0.85 + 0.25 * head), front);
  vec3 p = vec3(position.x, beat * 0.95 * gain, position.z);

  float ends = smoothstep(-1.7, -1.0, position.x) * smoothstep(1.7, 1.35, position.x);
  vAlpha = ends * (0.3 + 0.7 * abs(beat)) * gain;
  vHot = clamp(abs(beat) * 1.4, 0.0, 1.0);
  // The front row's spike is the live reading.
  vAccent = (1.0 - step(0.5, aRow)) * smoothstep(0.55, 0.95, beat);
  // With real data the accent marks the most recent active day instead.
  vAccent = mix(vAccent, (1.0 - step(0.5, abs(float(index) - uLastDay))) * smoothstep(0.15, 0.5, spike), front);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}

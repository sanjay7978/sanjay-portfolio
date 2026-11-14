// NIDS: a radar plate. A sweep turns; contacts light as it passes and fade.
// Two of them are intruders and show in the accent.
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uGlow;

varying vec2 vUv;

const float TAU = 6.2831853;

float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;
  float angle = atan(p.y, p.x);

  float rings = 0.0;
  for (int i = 1; i <= 4; i++) {
    rings += 1.0 - smoothstep(0.0, 0.006, abs(r - float(i) * 0.248));
    // (the outermost ring sits just inside the edge of the plate)
  }
  float axes = (1.0 - smoothstep(0.0, 0.003, abs(p.x))) + (1.0 - smoothstep(0.0, 0.003, abs(p.y)));

  float sweepAngle = uTime * 0.9;
  float behind = mod(sweepAngle - angle, TAU);
  float sweep = exp(-behind * 2.4);

  float contacts = 0.0;
  float intruders = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float a = h(fi + 1.0) * TAU;
    float radius = 0.25 + 0.65 * h(fi * 3.7 + 2.0);
    vec2 at = vec2(cos(a), sin(a)) * radius;
    float lit = exp(-mod(sweepAngle - a, TAU) * 1.2);
    float spot = (1.0 - smoothstep(0.018, 0.05, length(p - at))) * lit;
    if (i < 2) intruders += spot; else contacts += spot;
  }

  float base = rings * 0.5 + axes * 0.18 + sweep * 0.55 * (1.0 - r * 0.35);
  vec3 color = uColor * base + uGlow * contacts + uAccent * intruders * 1.4;
  float alpha = clamp(base + contacts + intruders, 0.0, 1.0);
  gl_FragColor = vec4(color, alpha);
}

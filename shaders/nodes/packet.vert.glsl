// udp_ai_transfer: packets cross between two hosts. Some are lost on the
// way and fall away; retransmissions are marked in the accent.
uniform float uTime;
uniform float uPx;
uniform float uSize;
uniform vec3 uA;
uniform vec3 uB;

attribute float aSeed;

varying float vAlpha;
varying float vHot;
varying float vAccent;

float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  float speed = 0.2 + 0.1 * h(aSeed * 7.1);
  float raw = uTime * speed + aSeed * 17.0;
  float cycle = floor(raw);
  float t = fract(raw);
  // Half the traffic flows back (acknowledgements).
  float back = step(0.5, h(aSeed * 3.3));
  float along = mix(t, 1.0 - t, back);

  float lane = h(aSeed * 5.7) - 0.5;
  vec3 p = mix(uA, uB, along);
  p.y += sin(along * 3.14159) * (0.22 + lane * 0.5);
  p.z += lane * 0.55 * sin(along * 3.14159);

  float fate = h(aSeed * 13.0 + cycle * 1.7);
  float lost = step(fate, 0.22);
  float resent = step(0.22, fate) * step(fate, 0.36);
  float drop = lost * smoothstep(0.42, 0.9, t);
  p.y -= drop * drop * 1.1;

  vAlpha = (1.0 - drop) * smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t);
  vHot = 0.25;
  vAccent = resent;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPx / max(0.1, -mv.z);
}

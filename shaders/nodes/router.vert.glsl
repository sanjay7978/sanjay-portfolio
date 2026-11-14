// Smart Router: a pulse leaves the root and commits to one branch.
uniform float uTime;
uniform float uPx;
uniform float uLeaves;
uniform float uSize;

attribute float aLeaf; // which root-to-leaf path this vertex belongs to
attribute float aT;    // 0 at the root, 1 at the leaf

varying float vAlpha;
varying float vHot;
varying float vAccent;

float hash1(float n) { return fract(sin(n * 91.345) * 47453.5453); }

void main() {
  const float period = 2.6;
  float cycle = floor(uTime / period);
  float head = fract(uTime / period) * 1.45; // runs past the leaf, then rests
  float chosen = floor(hash1(cycle + 3.0) * uLeaves);
  float on = 1.0 - step(0.5, abs(aLeaf - chosen));

  float pulse = on * smoothstep(0.2, 0.0, abs(aT - head));
  float trail = on * step(aT, head) * 0.45;
  vAlpha = 0.3 + trail + pulse;
  vHot = pulse;
  // The chosen destination lights in the accent once the pulse arrives.
  vAccent = on * step(0.97, aT) * smoothstep(1.0, 1.1, head);

  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // Destinations are larger than the beads along the way.
  float destination = step(0.97, aT);
  gl_PointSize = uSize * uPx / max(0.1, -mv.z) * (0.5 + 0.9 * destination + pulse * 0.8 + vAccent);
}

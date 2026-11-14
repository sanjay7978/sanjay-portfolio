// Journey: a beam of light travels from uFrom to uTo. Behind its head the
// beam stays lit; milestones ignite as the head passes them.
uniform float uPx;
uniform float uSize;
uniform float uHead;     // 0..1 along the beam
uniform float uLatest;   // position of the most recently passed milestone
uniform float uFade;
uniform vec3 uFrom;
uniform vec3 uTo;

attribute float aT;      // position along the beam
attribute float aKind;   // 0 = beam, 1 = milestone, 2 = the head itself

varying float vAlpha;
varying float vHot;
varying float vAccent;

void main() {
  float isMilestone = 1.0 - step(0.5, abs(aKind - 1.0));
  float isHead = step(1.5, aKind);
  float t = mix(aT, uHead, isHead);
  vec3 p = mix(uFrom, uTo, t);

  float behind = step(t, uHead);
  float nearHead = exp(-max(0.0, uHead - t) * 7.0) * behind;
  float lit = 0.07 + behind * (0.22 + 0.7 * nearHead);

  // A milestone flares as the head crosses it, then stays lit.
  float passed = smoothstep(t - 0.004, t + 0.012, uHead);
  float flare = exp(-max(0.0, uHead - t) * 22.0) * passed;
  lit = mix(lit, 0.16 + passed * (0.75 + flare), isMilestone);
  lit = mix(lit, 1.0, isHead);

  vAlpha = lit * uFade;
  vHot = mix(nearHead, max(flare, 0.3 * passed), isMilestone) + isHead;
  // The newest milestone carries the accent: this is where the story is now.
  vAccent = isMilestone * passed * (1.0 - step(0.002, abs(aT - uLatest)));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = mix(0.35, 1.0 + flare * 1.2, isMilestone);
  size = mix(size, 1.5, isHead);
  // Capped, so a bead that drifts close to the camera never becomes a blob.
  gl_PointSize = min(uSize * size * uPx / max(0.1, -mv.z), 16.0 * uPx * size);
}

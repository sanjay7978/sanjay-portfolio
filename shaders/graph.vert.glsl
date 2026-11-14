// Skills graph: nodes (points) and links (lines) share this shader.
// aLit is each node's brightness; lines carry the brightness of their ends.
uniform float uPx;
uniform float uSize;
uniform float uFade;

attribute float aSize;
attribute float aLit;
attribute float aAccent;

varying float vAlpha;
varying float vHot;
varying float vAccent;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aSize * uPx / max(0.1, -mv.z) * (0.7 + 0.5 * aLit);
  vAlpha = aLit * uFade;
  vHot = aLit * 0.45;
  vAccent = aAccent;
}

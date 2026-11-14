// Shared by the line- and point-based nodes. The vertex shader decides how
// bright (vAlpha), how hot (vHot -> glow white) and how "live" (vAccent).
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uGlow;
uniform float uPoint; // 1 = round point sprite, 0 = line

varying float vAlpha;
varying float vHot;
varying float vAccent;

void main() {
  float alpha = vAlpha;
  if (uPoint > 0.5) {
    float d = length(gl_PointCoord - 0.5);
    alpha *= 1.0 - smoothstep(0.2, 0.5, d);
  }
  if (alpha < 0.004) discard;
  vec3 color = mix(uColor, uGlow, clamp(vHot, 0.0, 1.0));
  color = mix(color, uAccent, clamp(vAccent, 0.0, 1.0));
  // Hot and live marks are written above 1.0: that is what blooms.
  color *= 1.0 + clamp(vHot, 0.0, 1.0) * 0.9 + clamp(vAccent, 0.0, 1.0) * 0.9;
  gl_FragColor = vec4(color, alpha);
}

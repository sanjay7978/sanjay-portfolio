// Circle of confusion from a depth-buffer value: negative in front of the
// focus, positive behind it, as a share of the largest blur (-1..1).
// Shared by the depth-of-field passes and the final pass.
// Needs #include <packing> before it.
uniform float uNear;
uniform float uFar;
uniform float uFocus;     // focus distance, world units
uniform vec2 uAperture;   // blur per unit of (distance - focus) / distance: in front, behind
uniform float uBand;      // kept sharp: this share of the focus distance either side of it
uniform float uEdgeBlur;  // blur toward the frame's corners, as a share of the largest

// How far into the frame's corners a point lies: 0 over most of the frame,
// 1 in the corners themselves.
float edgeAmount(vec2 uv, float aspect) {
  vec2 c = (uv - 0.5) * vec2(min(aspect, 1.8), 1.0);
  float corner = length(vec2(min(aspect, 1.8), 1.0) * 0.5);
  float e = smoothstep(0.8, 1.0, length(c) / corner);
  return e * e;
}

float focusCoc(float depth, vec2 uv, float aspect) {
  float z = depth >= 1.0 ? uFar : -perspectiveDepthToViewZ(depth, uNear, uFar);
  float off = z - uFocus;
  float outside = sign(off) * max(abs(off) - uBand * uFocus, 0.0) / max(z, 0.001);
  float coc = clamp(outside * (off < 0.0 ? uAperture.x : uAperture.y), -1.0, 1.0);
  // Like a real lens, the frame softens toward its corners.
  float edge = uEdgeBlur * edgeAmount(uv, aspect);
  return coc < 0.0 ? min(coc, -edge) : max(coc, edge);
}

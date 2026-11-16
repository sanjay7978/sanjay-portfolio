varying vec2 vPlane;
varying float vViewZ;

void main() {
  vPlane = position.xy;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewZ = mv.z;
  gl_Position = projectionMatrix * mv;
}

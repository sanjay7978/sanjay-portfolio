// For shaded surfaces (crystal, radar): passes uv, object position, view position.
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vView;

void main() {
  vUv = uv;
  vPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vView = mv.xyz;
  gl_Position = projectionMatrix * mv;
}

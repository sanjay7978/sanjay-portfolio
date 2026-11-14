// CDC Mail Tracker: instanced envelopes. instanceColor carries the tint
// (white while orbiting, accent when caught) pre-multiplied by its fade.
varying vec2 vUv;
varying vec3 vTint;

void main() {
  vUv = uv;
  vTint = vec3(1.0);
  #ifdef USE_INSTANCING_COLOR
    vTint = instanceColor;
  #endif
  vec4 world = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    world = instanceMatrix * world;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * world;
}

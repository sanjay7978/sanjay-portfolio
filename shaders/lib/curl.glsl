// Curl of a 3D noise field: a divergence-free flow, so particles swirl
// without bunching up. Requires lib/noise.glsl.
vec3 snoiseVec3(vec3 x) {
  return vec3(
    snoise(x),
    snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2)),
    snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4))
  );
}

vec3 curlNoise(vec3 p) {
  const float e = 0.1;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);
  vec3 x0 = snoiseVec3(p - dx);
  vec3 x1 = snoiseVec3(p + dx);
  vec3 y0 = snoiseVec3(p - dy);
  vec3 y1 = snoiseVec3(p + dy);
  vec3 z0 = snoiseVec3(p - dz);
  vec3 z1 = snoiseVec3(p + dz);
  vec3 c = vec3(
    y1.z - y0.z - z1.y + z0.y,
    z1.x - z0.x - x1.z + x0.z,
    x1.y - x0.y - y1.x + y0.x
  ) / (2.0 * e);
  return c / max(length(c), 0.0001);
}

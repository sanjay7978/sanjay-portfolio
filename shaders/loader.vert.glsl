// Loader particles: noise -> the name -> outward shatter.
uniform float uTime;
uniform float uAssemble; // 0..1, follows the real loading progress
uniform float uShatter;  // 0..1, after loading completes
uniform float uSize;
uniform float uPixelRatio;

attribute vec3 aTarget;
attribute float aSeed;

varying float vAlpha;

void main() {
  // Each particle arrives at a slightly different moment.
  float a = clamp(uAssemble * 1.3 - aSeed * 0.3, 0.0, 1.0);
  a = a * a * (3.0 - 2.0 * a);

  vec3 jitter = vec3(
    sin(uTime * 1.3 + aSeed * 40.0),
    cos(uTime * 1.1 + aSeed * 31.0),
    sin(uTime * 0.9 + aSeed * 17.0)
  ) * 0.08 * (1.0 - a);

  vec3 p = mix(position + jitter, aTarget, a);

  // Shatter: away from the centre and toward the camera.
  vec3 dir = normalize(vec3(aTarget.xy, 0.0) + position * 0.4 + vec3(0.0, 0.0, 0.8));
  p += dir * uShatter * (3.0 + aSeed * 11.0);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio / max(0.1, -mv.z);

  vAlpha = (0.3 + 0.7 * a) * (1.0 - smoothstep(0.35, 1.0, uShatter));
}

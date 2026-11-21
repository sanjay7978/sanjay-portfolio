// Lit air, at half its size in CSS pixels (a quarter at retina). For each pixel: the light that haze scatters
// toward the camera between the lens and the first solid surface. Barely
// any in open air, plus a warm glow around each light source, worked
// out exactly along the ray (no marching, so no banding): a rock in front
// of a light cuts its glow, and the air in front of the rock stays lit.
// Slow 3D noise varies the density, so the air has form.
// Prepended at build time with <packing>.

uniform sampler2D tDepth;
uniform sampler3D tNoise;
uniform mat4 uProjectionInverse;
uniform mat4 uCameraWorld;
uniform float uNear;
uniform float uFar;
uniform float uReach;          // haze ends here
uniform vec3 uAmbient;         // colour times density of the air everywhere
uniform vec4 uLights[4];       // xyz position, w radius
uniform vec3 uLightColors[4];  // colour times strength; black is off
uniform float uNoise;          // 0 even density, 1 from nothing to double
uniform float uScale;          // noise periods per world unit
uniform vec3 uDrift;

varying vec2 vUv;

// The integral of 1 / (k² + s²)² over s: the glow around a light falls off as
// (r² / (r² + d²))², tight enough that a light lights the air near it, not the frame.
float falloff(float s, float k) {
  float k2 = k * k;
  return s / (2.0 * k2 * (s * s + k2)) + atan(s / k) / (2.0 * k2 * k);
}

float density(vec3 p) {
  vec3 q = p * uScale + uDrift;
  float n = texture(tNoise, q).r * 0.65 + texture(tNoise, q * 2.7 - uDrift * 0.6).r * 0.35;
  return mix(1.0, n * 2.0, uNoise);
}

void main() {
  float depth = texture2D(tDepth, vUv).x;
  vec4 view = uProjectionInverse * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 ray = normalize(view.xyz / view.w);
  float z = depth >= 1.0 ? uReach : -perspectiveDepthToViewZ(depth, uNear, uFar);
  float far = min(z / max(-ray.z, 0.001), uReach);
  vec3 origin = uCameraWorld[3].xyz;
  vec3 dir = normalize(mat3(uCameraWorld) * ray);

  vec3 light = uAmbient * far * density(origin + dir * far * 0.5);
  for (int i = 0; i < 4; i++) {
    vec3 color = uLightColors[i];
    if (color.r + color.g + color.b <= 0.0) continue;
    vec3 toLight = uLights[i].xyz - origin;
    float r = uLights[i].w;
    float b = dot(toLight, dir);  // where the ray passes closest
    float k = sqrt(r * r + max(dot(toLight, toLight) - b * b, 0.0));
    // Along the ray from the lens to the surface; a ray through the centre
    // of the light, unblocked, collects 1 whatever the radius.
    float through = r * r * r * (falloff(far - b, k) - falloff(-b, k)) * 0.63661977;
    light += color * through * density(origin + dir * clamp(b, 0.0, far));
  }
  gl_FragColor = vec4(light, 1.0);
}

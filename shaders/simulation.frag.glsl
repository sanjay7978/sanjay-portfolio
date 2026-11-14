// One step of the particle simulation. Each texel is one particle:
// rgb = position, a = energy (how recently the cursor disturbed it).
// Prepended at build time with lib/noise.glsl and lib/curl.glsl.
uniform sampler2D uPos;
uniform sampler2D uOrigin; // rgb = noise-field position, a = per-particle seed
uniform sampler2D uName;   // positions on the letters
uniform sampler2D uOrb;    // positions on the orb

uniform float uTime;
uniform float uDelta;
uniform float uAssemble;   // 0..1 noise -> name (real loading progress)
uniform float uOrbMix;     // 0..1 name -> orb
uniform float uAttract;    // pull toward the target, per second
uniform float uCurl;       // flow speed
uniform float uPulse;      // orb breathing
uniform float uBurst;      // outward shatter speed
uniform vec3 uBurstCentre;
uniform float uSnap;       // 1 = jump straight to the target

uniform vec3 uRayOrigin;   // cursor ray in world space
uniform vec3 uRayDir;
uniform float uPointerStrength;
uniform float uPointerRadius;

varying vec2 vUv;

void main() {
  vec4 prev = texture2D(uPos, vUv);
  vec4 origin = texture2D(uOrigin, vUv);
  float seed = origin.a;

  // Particles reach the letters at slightly different moments.
  float a = clamp(uAssemble * 1.3 - seed * 0.3, 0.0, 1.0);
  a = a * a * (3.0 - 2.0 * a);
  vec3 target = mix(origin.rgb, texture2D(uName, vUv).rgb, a);
  target = mix(target, texture2D(uOrb, vUv).rgb * (1.0 + uPulse), uOrbMix);

  vec3 p = prev.rgb;

  p += curlNoise(p * 0.55 + vec3(0.0, uTime * 0.12, seed * 0.3)) * uCurl * uDelta;
  p += (target - p) * (1.0 - exp(-uAttract * (0.6 + 0.8 * seed) * uDelta));

  // Shatter: away from the name, biased toward the camera.
  vec3 away = (p - uBurstCentre) + (origin.rgb - uBurstCentre) * 0.15 + vec3(0.0, 0.0, 0.6);
  p += normalize(away) * uBurst * (0.5 + seed * 1.5) * uDelta;

  // Cursor: push particles off the ray that runs from the camera through it.
  vec3 closest = uRayOrigin + uRayDir * dot(p - uRayOrigin, uRayDir);
  vec3 off = p - closest;
  float d = length(off);
  float push = smoothstep(uPointerRadius, 0.0, d) * uPointerStrength;
  p += (off / max(d, 0.001)) * push * 6.0 * uDelta;

  // Energy marks the rim of the disturbance and lingers, so the cursor
  // leaves a short glowing wake.
  float rim = smoothstep(uPointerRadius * 1.35, uPointerRadius * 0.8, d) * uPointerStrength;
  float energy = max(prev.a * exp(-1.8 * uDelta), rim);

  if (uSnap > 0.5) {
    p = target;
    energy = 0.0;
  }
  gl_FragColor = vec4(p, energy);
}

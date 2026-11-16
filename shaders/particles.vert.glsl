// Draws one point per simulation texel.
uniform sampler2D uPos;
uniform float uSize;
uniform float uPixelRatio;
uniform float uFlash;
uniform float uFade;
uniform float uTime;
uniform float uForm;   // 0 = loader (uniform field), 1 = orb (structured)
uniform float uFocus;  // camera distance to the orb centre
uniform float uRadius;
uniform sampler2D uSynapse;
uniform float uSynapseMix;
uniform sampler2D uDisk;
uniform float uDiskMix;
uniform float uFrontOnly;
uniform float uHoleViewZ;
uniform vec2 uDiskRange; // inner, outer radius

attribute vec2 aRef;

varying float vAlpha;
varying float vEnergy;
varying float vPulse;
varying float vHeat;   // 0 at the disk's outer edge, 1 at its inner edge
varying float vDisk;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec4 data = texture2D(uPos, aRef);
  vec4 mv = modelViewMatrix * vec4(data.rgb, 1.0);
  gl_Position = projectionMatrix * mv;
  // The pass that redraws the disk over the hole keeps only what is nearer
  // than the hole. Everything else is moved off screen.
  if (uFrontOnly > 0.5 && mv.z < uHoleViewZ) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

  float depth = -mv.z;
  float size = uSize * uPixelRatio / max(depth, 0.1) * (0.6 + 0.8 * hash(aRef));
  // Cap the size so flying through the orb never fills the screen with discs.
  gl_PointSize = min(size, 7.0 * uPixelRatio) * (1.0 + uFlash * 1.5);

  // Orb structure: a slow noise field thins some regions out, so the orb
  // reads as drifting filaments rather than an even ball; the far side dims.
  float field = snoise(data.rgb * 0.85 + vec3(0.0, uTime * 0.05, 0.0));
  float density = mix(1.0, 0.4 + 0.6 * smoothstep(-0.55, 0.35, field), uForm);
  float front = 1.0 - smoothstep(uFocus - uRadius, uFocus + uRadius, depth);
  float depthCue = mix(1.0, 0.35 + 0.65 * front, uForm);

  // Synapses: a bright pulse travels along each filament.
  float packed = texture2D(uSynapse, aRef).a;
  float filament = floor(packed);
  float along = fract(packed);
  float phase = fract(along - uTime * 0.32 + hash(vec2(filament, 3.1)));
  float pulse = smoothstep(0.88, 1.0, phase) * uSynapseMix;
  vPulse = pulse;
  gl_PointSize *= 1.0 + pulse * 0.9;

  vAlpha = smoothstep(0.15, 1.1, depth) * uFade * density * depthCue;
  vAlpha *= mix(1.0, 0.42 + 1.8 * pulse, uSynapseMix);

  // Accretion disk: hotter and brighter toward the hole.
  float radius = texture2D(uDisk, aRef).r;
  vHeat = 1.0 - smoothstep(uDiskRange.x, uDiskRange.y, radius);
  vDisk = uDiskMix;
  vAlpha *= mix(1.0, 0.3 + 0.7 * vHeat, uDiskMix);
  gl_PointSize *= mix(1.0, 0.75, uDiskMix);
  vEnergy = data.a;
}

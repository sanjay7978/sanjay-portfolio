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

attribute vec2 aRef;

varying float vAlpha;
varying float vEnergy;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec4 data = texture2D(uPos, aRef);
  vec4 mv = modelViewMatrix * vec4(data.rgb, 1.0);
  gl_Position = projectionMatrix * mv;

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

  vAlpha = smoothstep(0.15, 1.1, depth) * uFade * density * depthCue;
  vEnergy = data.a;
}

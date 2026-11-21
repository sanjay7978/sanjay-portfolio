// The molten centre of the machined core: white-hot where it faces the
// viewer, cooling to ember only at its rim, with slow convection drifting
// across it. Written above 1.0, so it blooms.
// Prepended at build time with lib/noise.glsl.
uniform float uTime;
uniform float uHeat;
uniform vec3 uEmber;
uniform vec3 uGlow;

varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vec3 p = normalize(vPos);
  // Broad slow cells, with finer threads drifting over them.
  float cells = snoise(p * 1.6 + vec3(0.0, uTime * 0.08, 0.0));
  float threads = snoise(p * 4.8 + vec3(uTime * 0.15, 0.0, -uTime * 0.1));
  float heat = 0.62 + 0.25 * cells + 0.13 * threads;
  float facing = abs(dot(normalize(vNormal), normalize(vView)));
  float core = pow(facing, 0.8) * heat;
  vec3 color = mix(uEmber, uGlow, smoothstep(0.25, 0.85, core));
  gl_FragColor = vec4(color * (0.6 + 1.6 * core) * uHeat, 1.0);
}

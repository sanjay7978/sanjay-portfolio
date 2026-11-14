// Credit Risk Engine: a faceted crystal. Fracture lines spread as risk
// rises, and turn to the accent when it is high.
// Prepended at build time with lib/noise.glsl.
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uGlow;
uniform vec3 uNavy;

varying vec3 vPos;
varying vec3 vView;

void main() {
  // Flat facets from screen-space derivatives: no normals needed.
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 v = normalize(-vView);
  float rim = pow(1.0 - abs(dot(n, v)), 2.5);
  float facet = 0.5 + 0.5 * dot(n, normalize(vec3(0.4, 0.8, 0.5)));

  float risk = 0.5 + 0.5 * sin(uTime * 0.28);
  float major = 1.0 - smoothstep(0.0, 0.028, abs(snoise(vPos * 1.9 + 7.0)));
  float minor = 1.0 - smoothstep(0.0, 0.022, abs(snoise(vPos * 4.2 - 3.0)));

  vec3 body = uNavy * (0.35 + 0.9 * facet);
  // Hairline fractures stay pale; only the main faults go to the accent,
  // and only near peak risk.
  float alarm = smoothstep(0.78, 0.97, risk);
  vec3 color = body + uColor * rim * 0.5;
  color += uGlow * minor * smoothstep(0.55, 0.95, risk) * 0.45;
  color += mix(uGlow, uAccent, alarm) * major * smoothstep(0.08, 0.5, risk) * 1.7;
  gl_FragColor = vec4(color, 1.0);
}

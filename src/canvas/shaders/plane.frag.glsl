uniform sampler2D tSet;
uniform sampler2D tBlueprint;
uniform float uHover;
uniform float uBend;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uSize;
uniform float uRadius;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 aspect = vec2(uSize.x / uSize.y, 1.0);
  // Gooey reveal growing from the pointer until the blueprint covers the set.
  float d = distance(vUv * aspect, uMouse * aspect);
  float n = noise(vUv * aspect * 5.0 + uTime * 0.35) * 0.65 + noise(vUv * aspect * 11.0 - uTime * 0.2) * 0.35;
  float front = uHover * 2.3 - d + (n - 0.5) * 0.5 * (1.0 - uHover * uHover) - 0.12;
  float reveal = smoothstep(0.0, 0.035, front) * step(0.001, uHover);
  float rim = smoothstep(-0.1, 0.02, front) * (1.0 - smoothstep(0.02, 0.16, front)) * step(0.001, uHover) * (1.0 - uHover * 0.9);

  float shift = uBend * 0.012 + rim * 0.012;
  vec2 uv = vUv + rim * 0.014 * (vUv - uMouse);
  vec3 set = vec3(texture2D(tSet, uv + vec2(shift, 0.0)).r, texture2D(tSet, uv).g, texture2D(tSet, uv - vec2(shift, 0.0)).b);
  vec3 plan = vec3(texture2D(tBlueprint, uv + vec2(shift, 0.0)).r, texture2D(tBlueprint, uv).g, texture2D(tBlueprint, uv - vec2(shift, 0.0)).b);

  vec2 q = abs(vUv - 0.5) * uSize - uSize * 0.5 + uRadius;
  float edge = length(max(q, 0.0)) - uRadius;
  gl_FragColor = vec4(mix(set, plan, reveal), 1.0 - smoothstep(-1.0, 0.5, edge));
  #include <colorspace_fragment>
}

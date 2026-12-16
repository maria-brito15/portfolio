// Two cannons in the wings. Closed-form flight, so nothing has to be simulated.
attribute vec4 seed;
uniform vec2 uView;
uniform float uAge;
uniform float uDpr;
uniform vec3 uPalette[5];
varying vec3 vColor;
varying float vSpin;
varying float vFlip;
varying float vFade;

void main() {
  float age = max(uAge - seed.w * 0.22, 0.0);
  float side = seed.x < 0.5 ? -1.0 : 1.0;
  float angle = mix(0.75, 1.45, seed.y);
  float power = uView.y * mix(0.7, 2.2, seed.z);
  vec2 launch = vec2(-side * cos(angle) * min(1.0, uView.x / uView.y), sin(angle)) * power;
  // Air drag eats the launch speed, then each piece drifts down at its own pace.
  float drag = 2.3;
  vec2 p = vec2(side * uView.x * 0.52, -uView.y * 0.42) + launch * (1.0 - exp(-drag * age)) / drag * 1.5;
  p.y -= uView.y * mix(0.16, 0.3, fract(seed.z * 13.0)) * max(age - 0.35, 0.0) * 1.15;
  p.x += sin(age * 2.6 + seed.y * 40.0) * 22.0 * min(age, 1.0);
  vColor = uPalette[int(floor(fract(seed.y * 17.0) * 4.999))];
  vSpin = seed.z * 6.28 + age * (seed.x - 0.5) * 9.0;
  vFlip = abs(cos(age * mix(4.0, 9.0, seed.w) + seed.x * 6.0));
  vFade = step(0.001, age) * (1.0 - smoothstep(3.4, 4.6, uAge));
  gl_Position = vec4(p / uView * 2.0, 0.0, 1.0);
  gl_PointSize = (uView.x < 768.0 ? 10.0 : 14.0) * mix(0.7, 1.3, seed.w) * uDpr;
}

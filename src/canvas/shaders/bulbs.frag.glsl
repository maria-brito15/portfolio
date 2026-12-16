// Marquee: a run of warm bulbs around the edge of the screen. They chase during the show.
uniform vec2 uView;
uniform float uTime;
uniform float uLevel;
uniform float uShow;
uniform vec3 uGold;
varying vec2 vPos;

float bulb(float along, float across, float len, float offset) {
  float spacing = len / floor(len / (uView.x < 768.0 ? 24.0 : 30.0));
  float i = floor(along / spacing);
  float d = length(vec2((fract(along / spacing) - 0.5) * spacing, across));
  float chase = step(mod(i + offset - floor(uTime * 9.0), 3.0), 0.5);
  float twinkle = 0.55 + 0.45 * sin(uTime * 1.7 + i * 2.4 + offset);
  float power = mix(0.3 * twinkle, 0.25 + 0.95 * chase, uShow);
  return power * (smoothstep(3.0, 1.6, d) * 1.5 + 0.4 * exp(-d * 0.42));
}

void main() {
  vec2 p = vPos + uView * 0.5;
  float inset = 8.0;
  float light = 0.0;
  if (p.y < 30.0) light += bulb(p.x, p.y - inset, uView.x, 0.0);
  if (p.y > uView.y - 30.0) light += bulb(p.x, p.y - uView.y + inset, uView.x, 1.0);
  if (p.x < 30.0) light += bulb(p.y, p.x - inset, uView.y, 2.0);
  if (p.x > uView.x - 30.0) light += bulb(p.y, p.x - uView.x + inset, uView.y, 0.0);
  if (light < 0.002) discard;
  gl_FragColor = vec4(mix(uGold, vec3(1.0, 0.9, 0.7), clamp(light - 0.6, 0.0, 1.0)) * light * uLevel, 1.0);
  #include <colorspace_fragment>
}

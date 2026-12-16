// Stage beams, drawn behind the particles. Units are CSS px, origin at the centre.
uniform vec2 uView;
uniform vec2 uAim[3];
uniform float uLevel;
uniform float uBoards;
uniform float uBackLight;
uniform float uTime;
uniform vec3 uLeft;
uniform vec3 uRight;
uniform vec3 uFollow;
uniform vec3 uKey;
uniform float uRise;
varying vec2 vPos;

float beam(vec2 p, vec2 lamp, vec2 aim, float spread) {
  vec2 axis = aim - lamp;
  float len = length(axis);
  axis /= len;
  float along = dot(p - lamp, axis);
  float off = abs(dot(p - lamp, vec2(-axis.y, axis.x)));
  float width = 10.0 + max(along, 0.0) * spread;
  float cone = smoothstep(width, width * 0.25, off) * step(0.0, along);
  // Haze catches the light near the lamp and lets go after the target.
  return cone * (0.35 + 0.65 * exp(-along / uView.y)) * smoothstep(len * 1.7, len * 0.7, along);
}

float pool(vec2 p, vec2 aim, float size) {
  vec2 d = (p - aim) / vec2(size, size * 0.6);
  return exp(-dot(d, d) * 2.2);
}

void main() {
  float top = uView.y * 0.62;
  float side = uView.x * 0.42;
  float haze = 0.85 + 0.15 * sin(vPos.x * 0.006 + uTime * 0.5) * sin(vPos.y * 0.009 - uTime * 0.4);
  // Tall screens: the same beams would cover everything, so narrow and dim them.
  float room = clamp(uView.x / uView.y, 0.5, 1.0);
  vec3 outer = uLeft * beam(vPos, vec2(-side, top), uAim[0], 0.13 * room) +
    uRight * beam(vPos, vec2(side, top), uAim[1], 0.13 * room);
  float follow = beam(vPos, vec2(0.0, top), uAim[2], 0.2 * room);
  float floorLight = pool(vPos, uAim[2], min(uView.x * 0.5, uView.y * 0.55));
  vec3 color = outer * 0.3 + uFollow * (follow * 0.12 + floorLight * 0.06);
  // Colour washes coming in from the wings.
  float wing = vPos.x / uView.x;
  color += (uLeft * exp(-(wing + 0.5) * 5.0) + uRight * exp((wing - 0.5) * 5.0)) * 0.07;
  // Boards: planks running to a vanishing point, only as bright as the light that falls on them.
  float horizon = -uView.y * 0.3;
  float depth = horizon - vPos.y;
  if (depth > 0.0) {
    float plank = vPos.x / (depth + uView.y * 0.16) * 5.0;
    float id = floor(plank);
    float joint = smoothstep(0.0, 0.07, fract(plank)) * smoothstep(1.0, 0.93, fract(plank));
    float grain = 0.75 + 0.25 * fract(sin(id * 91.7) * 437.5);
    float lit = exp(-pow((vPos.x - uAim[2].x * 0.6) / (uView.x * 0.5), 2.0));
    // The boards pick up whichever lamp is nearest.
    vec3 light = mix(uFollow, wing < 0.0 ? uLeft : uRight, smoothstep(0.06, 0.4, abs(wing)));
    color += light * grain * mix(0.25, 1.0, joint) * lit * uBoards * 0.13 * smoothstep(0.0, uView.y * 0.03, depth);
  }
  // The burst behind the soloist.
  vec2 from = vPos - vec2(0.0, uView.y * 0.12 * uRise);
  float angle = atan(from.y, from.x);
  float rays = pow(abs(cos(angle * 8.0 + uTime * 0.16)), 10.0) + 0.5 * pow(abs(cos(angle * 5.0 - uTime * 0.11)), 14.0);
  float burst = rays * exp(-length(from) / (uView.y * 0.55)) + exp(-length(from) / (uView.y * 0.14));
  color += mix(uKey, uLeft, smoothstep(0.1, 0.6, length(from) / uView.y)) * burst * uRise * uBackLight * 0.3;
  // Footlights while the number is on.
  float foot = exp(-(vPos.y + uView.y * 0.5) / (uView.y * 0.2));
  color += uKey * foot * uBackLight * 0.1;
  color *= uLevel * haze * room;
  // Half a step of noise, so the soft gradients do not band.
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 420.0;
  gl_FragColor = vec4(max(color, 0.0), 1.0);
  #include <colorspace_fragment>
}

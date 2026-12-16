#include ./goal.glsl
uniform sampler2D tOffset;
uniform sampler2D tVelocity;
uniform float uSize;
uniform float uGridAlpha;
uniform float uOutroSolid;
uniform float uDistance;
uniform vec3 uLens; // x, y, radius
attribute vec2 ref;
varying float vAlpha;
varying float vHeat;
varying float vStage;
varying vec3 vDress;
uniform vec3 uKey;
uniform vec3 uBone;
uniform vec3 uPalette[5];

void main() {
  vec4 name = texture2D(tName, ref);
  vec3 seed = hash3(ref + 0.137);
  vec2 clock = clocks(name, seed);
  vec3 offset = texture2D(tOffset, ref).xyz;
  float speed = length(texture2D(tVelocity, ref).xyz);
  vec3 p = goal(ref);

  float cloudAlpha = uIntro * (0.1 + 0.8 * seed.y * seed.y * seed.y);
  // In formation the figures have to read, so every particle counts. They flare on the beat.
  float staged = uTo > 0.5 ? (uFrom > 0.5 ? 1.0 : uMorph) : 1.0 - uMorph;
  cloudAlpha = mix(cloudAlpha, uIntro * (0.3 + 0.35 * seed.y + 0.25 * uPulse), staged);
  float lens = 1.0 - smoothstep(uLens.z * 0.45, uLens.z + 1.0, distance(name.xy, uLens.xy));
  float moved = clamp(length(offset) / 30.0, 0.0, 1.0);
  float halo = max(0.2, max(lens * step(1.0, uLens.z), moved));
  float nameAlpha = mix(1.0, halo, uSolid * (1.0 - smoothstep(0.0, 0.05, uScroll)));
  float alpha = mix(cloudAlpha, nameAlpha, clock.x);
  // Bright while the floor is being laid, then dimmed to a background hairline.
  float sheetAlpha = mix(uGridAlpha * 4.0, uGridAlpha, smoothstep(0.72, 1.0, uScroll));
  alpha = mix(alpha, sheetAlpha * (0.6 + 0.8 * seed.z), smoothstep(0.55, 1.0, clock.y));
  alpha = mix(alpha, 0.75, gOutro.x);
  alpha = mix(alpha, mix(1.0, max(0.25, moved), uOutroSolid), gOutro.y);
  vAlpha = alpha;

  // Hot while being placed, cooling down once locked.
  float placing = smoothstep(0.3, 0.75, clock.x) * (1.0 - smoothstep(0.86, 1.0, clock.x));
  float leaving = sin(3.14159 * clock.y) * step(0.82, seed.x);
  float flicked = smoothstep(260.0, 1100.0, speed) * 0.85;
  // A few dancers wear the accent colour.
  float costume = gCast >= 20.0 ? 0.0 : staged * (1.0 - clock.x) * step(0.94, fract(seed.y * 61.0)) * (0.6 + 0.4 * uPulse);
  placing = max(placing, costume);
  // Set pieces take the light, performers wear their own colour, the cape runs through three.
  vec3 stage = mix(uBone, uKey, 0.7);
  if (gCast >= 20.0) {
    stage = pow(gInk, vec3(2.2));
  } else if (gCast >= 10.0) {
    float u = gCast - 10.0;
    stage = mix(uPalette[2], uPalette[4], smoothstep(0.1, 0.5, u));
    stage = mix(stage, uPalette[3], smoothstep(0.4, 0.7, u));
    stage = mix(stage, uPalette[1], smoothstep(0.65, 0.95, u));
  } else if (gCast >= 0.0) {
    stage = mix(uBone, uPalette[int(mod(gCast, 5.0))], 0.82);
  }
  // Afterwards the colours stay in the dust of the name and in its fall to the floor.
  vec3 dust = uPalette[int(floor(fract(name.w * 2.2 + seed.x * 0.5) * 4.999))];
  float loud = max(uSolid, smoothstep(0.0, 0.05, uScroll)) * (1.0 - smoothstep(0.6, 1.0, clock.y));
  vDress = mix(stage, dust, clock.x);
  vStage = max(staged * (1.0 - clock.x), clock.x * loud * 0.8);
  vHeat = clamp(max(placing, max(leaving, flicked)), 0.0, 1.0);

  float bow = gOutro.x * (1.0 - gOutro.y);
  vDress = mix(vDress, stage, bow);
  vStage = mix(max(vStage, gOutro.y * 0.8), 1.0, bow);
  vHeat = max(vHeat, smoothstep(0.3, 0.75, gOutro.y) * (1.0 - smoothstep(0.86, 1.0, gOutro.y)));

  vec4 view = modelViewMatrix * vec4(p + offset, 1.0);
  gl_Position = projectionMatrix * view;
  float scale = mix(0.75 + fract(seed.x * 97.0) * 0.7, 1.0, clock.x);
  gl_PointSize = max(1.0, uSize * scale * uDistance / -view.z);
}

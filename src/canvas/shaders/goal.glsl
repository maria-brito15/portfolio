// Where a particle *should* be. It is a pure function of the timeline, so the assembly lands on an
// exact frame and scrolling back up rebuilds the name. The simulation only adds the pointer offset.
uniform sampler2D tName;
uniform sampler2D tGrid;
uniform float uTime;
uniform float uIntro;
uniform float uAssemble;
uniform float uSolid;
uniform float uScroll;
uniform vec2 uView;
uniform vec2 uTilt;
uniform float uFrom;
uniform float uTo;
uniform float uMorph;
uniform float uBeats;
uniform float uPulse;
uniform float uRise;
uniform sampler2D tOutro;
uniform float uOutro;
uniform float uLift;
uniform sampler2D tPictureFrom;
uniform sampler2D tPictureTo;

// Finale clocks: x = the dust has gathered, y = it has formed the last line.
vec2 gOutro = vec2(0.0);

const float TAU = 6.28318;

vec3 hash3(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(443.897, 441.423, 437.195));
  q += dot(q, q.yzx + 19.19);
  return fract((q.xxy + q.yzz) * q.zyx);
}

// Curl of a sine potential: divergence-free like curl noise, at a fraction of the cost.
vec3 curl(vec3 p) {
  vec3 a = vec3(
    cos(p.y * 1.7 + p.z) - sin(p.z * 1.3 + p.x),
    cos(p.z * 1.7 + p.x) - sin(p.x * 1.3 + p.y),
    cos(p.x * 1.7 + p.y) - sin(p.y * 1.3 + p.z)
  );
  p = p * 2.3 + a * 0.6;
  vec3 b = vec3(
    cos(p.y * 1.7 + p.z) - sin(p.z * 1.3 + p.x),
    cos(p.z * 1.7 + p.x) - sin(p.x * 1.3 + p.y),
    cos(p.x * 1.7 + p.y) - sin(p.y * 1.3 + p.z)
  );
  return a + b * 0.45;
}

float lock(float t) {
  // The `assemble` curve, cubic-bezier(0.76, 0, 0.24, 1), is easeInOutQuart.
  t = clamp(t, 0.0, 1.0);
  return t < 0.5 ? 8.0 * t * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 4.0) * 0.5;
}

vec3 pitch(vec3 p, float a) {
  return vec3(p.x, p.y * cos(a) - p.z * sin(a), p.y * sin(a) + p.z * cos(a));
}

#include ./formations.glsl

// A drawn tableau. Its ink colour travels in w.
vec3 picture(float id, vec2 uv) {
  vec4 ink = abs(id - uTo) < 0.5 ? texture2D(tPictureTo, uv) : texture2D(tPictureFrom, uv);
  gCast = 20.0;
  gInk = floor(mod(vec3(ink.w / 65536.0, ink.w / 256.0, ink.w), 256.0)) / 255.0;
  bool ship = abs(id - 6.0) < 0.5;
  float a = ship ? 0.055 * sin(uTime * 1.9) : 0.014 * sin(uBeats * 3.14159);
  vec2 p = mat2(cos(a), sin(a), -sin(a), cos(a)) * ink.xy;
  if (ship) p.y += 0.018 * sin(uTime * 2.6);
  p *= 1.0 + 0.03 * uPulse;
  p *= min(uView.y * 0.72, uView.x * 0.64);
  return vec3(p.x, p.y + uView.y * 0.03, ink.z * 36.0);
}

vec3 formation(float id, vec3 seed, vec2 uv) {
  gCast = -1.0;
  if (id > 4.5) return picture(id, uv);
  vec3 g = hash3(uv + 0.53);
  if (id < 0.5) {
    vec3 cloud = (seed - 0.5) * vec3(uView * 1.25, 760.0);
    return cloud + curl(cloud * 0.0032 + uTime * 0.16) * 125.0;
  }
  if (id < 1.5) return revolve(seed, g);
  if (id < 2.5) return company(seed, g);
  if (id < 3.5) return clockwork(seed, g);
  return ascent(seed, g);
}

// Per-particle clocks: x = assembly, y = scroll-out.
vec2 clocks(vec4 name, vec3 seed) {
  float order = name.w * 0.82 + seed.x * 0.18;
  float a = clamp((uAssemble - order * 0.55) / 0.45, 0.0, 1.0);
  // The right side leaves first, so scrolling back compiles the name left to right again.
  float leave = (1.0 - name.w) * 0.6 + seed.y * 0.4;
  float s = clamp((uScroll - 0.04 - leave * 0.26) / 0.4, 0.0, 1.0);
  return vec2(a, s);
}

vec3 goal(vec2 uv) {
  vec4 name = texture2D(tName, uv);
  vec4 grid = texture2D(tGrid, uv);
  vec3 seed = hash3(uv + 0.137);
  vec2 clock = clocks(name, seed);
  vec3 p = name.xyz;

  if (clock.x < 1.0) {
    vec3 cloud = formation(uTo, seed, uv);
    if (uMorph < 1.0) {
      float m = lock((uMorph - seed.z * 0.25) / 0.75);
      float next = gCast;
      vec3 nextInk = gInk;
      vec3 before = formation(uFrom, seed, uv);
      // Costumes change halfway through the move.
      if (m > 0.5) {
        gCast = next;
        gInk = nextInk;
      }
      cloud = mix(before, cloud, m) + curl(before * 0.004) * 46.0 * sin(3.14159 * m);
    }
    cloud.z -= (1.0 - uIntro) * 900.0;
    // Routed like a trace on a board: run along x, then drop into the row.
    float ax = lock(clock.x * 1.45);
    float ay = lock(clock.x * 1.45 - 0.45);
    p = vec3(mix(cloud.x, name.x, ax), mix(cloud.y, name.y, ay), mix(cloud.z, name.z, ay));
  }

  // Dust that lifts off the finished letters. Most particles stay put, a few travel.
  float loose = seed.z * seed.z * seed.z;
  vec3 drift = curl(vec3(name.xy * 0.006, seed.x) + uTime * 0.12);
  p += (drift * 22.0 * clamp(uView.x / 1440.0, 0.4, 1.0) + vec3(uTilt * 46.0, 0.0)) * loose * uSolid * (1.0 - clock.y);

  if (clock.y > 0.0) {
    float s = clock.y;
    // The sheet is a floor the particles land on, then it swings up to face the camera.
    float angle = mix(1.36, 0.0, lock((uScroll - 0.58) / 0.4));
    vec3 sheet = vec3(grid.x, grid.y * cos(angle), -grid.y * sin(angle));
    sheet.y -= uView.y * 0.36 * sin(angle);
    float fall = s * s * (3.0 - 2.0 * s);
    float gravity = s * s * s;
    vec3 q = vec3(mix(p.x, sheet.x, fall), mix(p.y, sheet.y, gravity), mix(p.z, sheet.z, fall));
    q += curl(p * 0.004 + seed * 0.4 + s) * 90.0 * sin(3.14159 * s) * (1.0 - 0.6 * s);
    p = q;
  }
  if (uOutro > 0.0) {
    vec4 last = texture2D(tOutro, uv);
    gOutro.x = lock((uOutro - seed.z * 0.08) / 0.4);
    gOutro.y = clamp((uOutro - 0.36 - last.w * 0.26) / 0.28, 0.0, 1.0);
    vec3 dust = formation(0.0, seed, uv);
    p = mix(p, dust, gOutro.x) + curl(p * 0.004) * 60.0 * sin(3.14159 * gOutro.x);
    p = mix(p, last.xyz, lock(gOutro.y));
    // Once the finale scrolls on, the letters travel with the page.
    p.y += uLift;
  }
  return p;
}

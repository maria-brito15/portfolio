// The staging. Every function maps a particle's random seeds (s, g) to a place in the scene, in px.

// Who this particle belongs to: -1 scenery, 0+ a performer or gear, 10 + u the cape.
float gCast = -1.0; // 20 = a drawn picture, coloured by gInk
vec3 gInk = vec3(1.0);

// One performer, feet at the origin. `punch` raises the arm and widens the stance.
vec2 person(float part, float t, vec2 j, float h, float punch, float side) {
  vec2 p;
  if (part < 0.13) {
    p = vec2(0.0, 0.9) + vec2(cos(t * TAU), sin(t * TAU) * 1.15) * 0.058 * sqrt(j.x);
  } else if (part < 0.42) {
    p = vec2((j.x * 2.0 - 1.0) * mix(0.066, 0.115, t), mix(0.45, 0.82, t));
  } else if (part < 0.62) {
    // Coat tails, swinging against the punch.
    p = vec2((j.x * 2.0 - 1.0) * mix(0.16, 0.07, t), mix(0.2, 0.47, t));
    p.x -= side * punch * 0.07 * (1.0 - t);
  } else if (part < 0.82) {
    float leg = j.y > 0.5 ? 1.0 : -1.0;
    vec2 foot = vec2(leg * (0.06 + punch * (leg == side ? 0.17 : 0.1)), 0.0);
    p = mix(vec2(leg * 0.04, 0.47), foot, t) + (j.x - 0.5) * 0.034;
  } else {
    float raised = step(0.4, j.y);
    vec2 hand = mix(vec2(-side * 0.2, 0.5), side * vec2(0.2, 0.0) + vec2(0.0, 0.52 + punch * 0.62), raised);
    vec2 shoulder = vec2(mix(-side, side, raised) * 0.1, 0.79);
    p = mix(shoulder, hand, t) + (j.x - 0.5) * 0.03;
  }
  return p * h;
}

// Peaks on every second beat, rippling across the stage.
float punchAt(float delay) {
  return pow(0.5 + 0.5 * cos(3.14159 * (uBeats - delay)), 2.0);
}

// A revolve inside a revolve, the company walking against the turn.
vec3 revolve(vec3 s, vec3 g) {
  float reach = min(uView.x * 0.52, uView.y * 0.78);
  float tilt = -1.12;
  vec3 ground = vec3(0.0, -uView.y * 0.1, 0.0);
  if (g.z < 0.4) {
    float n = uView.x < 768.0 ? 6.0 : 12.0;
    float i = floor(s.x * n);
    gCast = i;
    float a = i / n * TAU - uTime * 0.42;
    vec3 base = pitch(vec3(cos(a), sin(a), 0.0) * reach * 0.8, tilt);
    float h = min(uView.y * 0.25, uView.x * 0.4);
    float side = mod(i, 2.0) * 2.0 - 1.0;
    vec2 body = person(s.z, s.y, g.xy, h, 0.35 + 0.35 * sin(uTime * 5.0 + i * 2.0), side);
    return ground + base + vec3(body, 0.0);
  }
  float inner = step(g.z, 0.58);
  float spin = inner > 0.5 ? -uTime * 0.6 : uTime * 0.34;
  float a;
  float r;
  if (s.z < 0.62) {
    a = s.y * TAU;
    float ring = floor(s.x * 4.0) / 3.0;
    r = inner > 0.5 ? mix(0.12, 0.5, ring) : mix(0.55, 1.0, ring);
  } else {
    // Plank joints.
    float n = inner > 0.5 ? 12.0 : 36.0;
    a = floor(s.x * n) / n * TAU;
    r = inner > 0.5 ? mix(0.12, 0.5, s.y) : mix(0.55, 1.0, s.y);
  }
  r += (g.x - 0.5) * 0.008;
  return ground + pitch(vec3(cos(a + spin), sin(a + spin), 0.0) * r * reach, tilt);
}

// Two-storey timber scaffold with the company on both levels.
vec3 company(vec3 s, vec3 g) {
  bool narrow = uView.x < 768.0;
  float w = uView.x * 0.92;
  float h = min(uView.y, uView.x * 1.5);
  float low = -0.34 * h;
  float mid = 0.04 * h;
  float top = 0.37 * h;
  if (g.z < 0.36) {
    float bays = narrow ? 3.0 : 6.0;
    float bay = floor(s.x * bays);
    float left = -w * 0.5 + bay * w / bays;
    float span = w / bays;
    vec2 p;
    if (s.z < 0.36) {
      float level = floor(g.y * 3.0);
      p = vec2((s.x - 0.5) * w, level < 1.0 ? low : level < 2.0 ? mid : top);
      p.y -= floor(s.y * 2.0) * h * 0.016;
    } else if (s.z < 0.66) {
      float post = floor(s.x * (bays + 1.0));
      p = vec2(-w * 0.5 + post * span + (step(0.5, g.y) - 0.5) * h * 0.012, mix(low, top, s.y));
    } else if (s.z < 0.84) {
      // Knee braces under each deck.
      float dir = g.y > 0.5 ? 1.0 : -1.0;
      float deck = g.x > 0.5 ? mid : top;
      float edge = dir > 0.0 ? left : left + span;
      p = vec2(edge + dir * s.y * span * 0.24, deck - (1.0 - s.y) * h * 0.1);
    } else {
      // Slack ropes from the grid.
      p = vec2(left + s.y * span, top - sin(s.y * 3.14159) * h * 0.06 * (1.0 + mod(bay, 2.0)));
    }
    return vec3(p + (g.xy - 0.5) * 3.0, -60.0);
  }
  bool upper = g.z > 0.76;
  float n = narrow ? (upper ? 2.0 : 3.0) : (upper ? 5.0 : 6.0);
  float i = floor(s.x * n);
  gCast = i + (upper ? 2.0 : 0.0);
  float side = i < n * 0.5 ? 1.0 : -1.0;
  float height = h * (upper ? 0.26 : 0.32);
  float x = (i + 0.5) / n - 0.5;
  vec2 body = person(s.z, s.y, g.xy, height, punchAt(abs(x) * 0.5 + (upper ? 0.25 : 0.0)), side);
  return vec3(x * w + body.x, (upper ? mid : low) + body.y, upper ? -30.0 : 30.0);
}

// Meshed gears around a clock, advancing one notch per beat.
vec3 clockwork(vec3 s, vec3 g) {
  gCast = 0.0;
  float big = min(uView.y * 0.29, uView.x * 0.36);
  float beat = floor(uBeats) + lock(fract(uBeats) * 2.2);
  float turn = beat * TAU / 24.0;
  float teeth = 24.0;
  float rotation = turn;
  float radius = big;
  vec2 centre = vec2(0.0);
  if (s.x > 0.4) {
    float i = floor((s.x - 0.4) / 0.15);
    gCast = i + 1.0;
    float at = i < 1.0 ? 0.42 : i < 2.0 ? 2.5 : i < 3.0 ? 3.75 : 5.6;
    teeth = i < 1.0 ? 16.0 : i < 2.0 ? 14.0 : i < 3.0 ? 18.0 : 12.0;
    radius = big * teeth / 24.0;
    centre = vec2(cos(at), sin(at)) * (big + radius) * 1.02;
    // Teeth of one gear always meet the gaps of the other.
    rotation = at + 3.14159 - (3.14159 - 24.0 * (at - turn)) / teeth;
  }
  float a = s.y * TAU;
  float r;
  if (s.z < 0.5) {
    r = 1.0 + 0.055 * clamp(cos(a * teeth) * 3.0, -1.0, 1.0);
  } else if (s.z < 0.62) r = 0.84;
  else if (s.z < 0.72) r = 0.2;
  else if (s.x < 0.4) {
    if (s.z < 0.86) {
      a = floor(s.y * 12.0) / 12.0 * TAU;
      r = 0.68 + 0.1 * g.y;
    } else {
      // The hands run on their own time.
      bool minute = s.z < 0.94;
      a = 1.5708 - (minute ? beat * 0.5236 : beat * 0.1309) - rotation;
      r = s.y * (minute ? 0.64 : 0.44);
    }
  } else {
    a = floor(s.y * 5.0) / 5.0 * TAU;
    r = mix(0.2, 0.84, g.y);
  }
  vec2 p = centre + vec2(cos(a + rotation), sin(a + rotation)) * r * radius;
  return vec3(p + (g.xz - 0.5) * 3.5, (s.x > 0.4 ? -90.0 : 0.0) + (g.x - 0.5) * 14.0);
}

// One performer lifts off; the cape opens until it fills the stage.
vec3 ascent(vec3 s, vec3 g) {
  float h = min(uView.y, uView.x * 1.7);
  float rise = uRise * uRise * (3.0 - 2.0 * uRise);
  float floorY = -0.4 * h;
  float tall = h * 0.34;
  vec2 feet = vec2(0.0, mix(floorY, -0.02 * h, rise));
  if (g.z < 0.2) {
    float n = uView.x < 768.0 ? 7.0 : 15.0;
    float i = floor(s.x * n);
    gCast = i;
    float x = (i + 0.5) / n - 0.5;
    float side = x < 0.0 ? 1.0 : -1.0;
    vec2 body = person(s.z, s.y, g.xy, h * 0.19, 0.3 + 0.7 * punchAt(abs(x)), side);
    return vec3(x * uView.x * 1.02 + body.x, floorY - h * 0.03 + body.y, 70.0);
  }
  if (g.z < 0.34) {
    // Arms open as it goes up.
    if (s.z > 0.82) {
      float side = s.x > 0.5 ? 1.0 : -1.0;
      vec2 hand = vec2(side * (0.2 + 0.14 * rise), mix(0.5, 1.02, rise));
      vec2 arm = mix(vec2(side * 0.1, 0.79), hand, s.y) + (g.xy - 0.5) * 0.028;
      return vec3(feet + arm * tall, 40.0);
    }
    return vec3(feet + person(s.z, s.y, g.xy, tall, 0.0, 1.0), 40.0);
  }
  float u = s.y * 2.0 - 1.0;
  gCast = 10.0 + abs(u) * 0.999;
  u += 0.026 * sin(u * 38.0); // gathers the cloth into folds
  float v = sqrt(s.x);
  vec2 shoulder = feet + vec2(u * 0.1, 0.8) * tall;
  float open = mix(0.12, 0.56, rise);
  vec2 hem = vec2(u * uView.x * open, floorY + h * 0.1 * abs(u) + h * 0.025 * sin(u * 38.0));
  vec2 p = mix(shoulder, hem, v);
  p.x += sign(u) * sin(v * 3.14159) * abs(u) * uView.x * 0.07 * rise;
  float wind = sin(v * 5.0 - uBeats * 2.4 + u * 4.0) * v;
  p += vec2(wind * 0.018, wind * 0.022) * h;
  return vec3(p, -60.0 - 120.0 * v * abs(sin(u * 19.0)));
}

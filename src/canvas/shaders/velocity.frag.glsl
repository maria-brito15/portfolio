// tOffset / tVelocity are injected by GPUComputationRenderer. Offset = distance from the goal.
#include ./goal.glsl
uniform float uDelta;
uniform vec2 uPointer;
uniform vec2 uPointerPrev;
uniform vec2 uPointerVelocity;
uniform float uPointerOn;
uniform float uRadius;

const float OMEGA = 7.5; // critically damped: back in place in ~0.6s, no overshoot

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 offset = texture2D(tOffset, uv).xyz;
  vec3 velocity = texture2D(tVelocity, uv).xyz;
  vec3 push = vec3(0.0);

  if (uPointerOn > 0.5) {
    vec2 here = goal(uv).xy + offset.xy;
    // Distance to the segment covered this frame, so a fast flick leaves no gaps.
    vec2 path = uPointer - uPointerPrev;
    float along = clamp(dot(here - uPointerPrev, path) / max(dot(path, path), 1e-4), 0.0, 1.0);
    vec2 away = here - (uPointerPrev + path * along);
    float d = length(away);
    if (d < uRadius) {
      float seed = hash3(uv + 0.71).x;
      float near = 1.0 - d / uRadius;
      near *= near;
      float speed = min(length(uPointerVelocity), 3200.0);
      vec2 dir = away / max(d, 1.0);
      push.xy = dir * near * (5200.0 + speed * 5.0) * (0.5 + seed);
      push.xy += uPointerVelocity * near * 7.0 * seed;
      push.z = near * (seed - 0.35) * 9000.0;
    }
  }

  // Implicit step: stable for any frame time.
  float k = OMEGA * OMEGA;
  velocity = (velocity + uDelta * (push - k * offset)) /
    (1.0 + 2.0 * OMEGA * uDelta + k * uDelta * uDelta);
  gl_FragColor = vec4(velocity, 1.0);
}

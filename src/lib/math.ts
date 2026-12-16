export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Frame-rate independent lerp factor: `rate` is the per-frame factor at 60fps. */
export const damp = (rate: number, dt: number) => 1 - Math.pow(1 - rate, dt * 60);

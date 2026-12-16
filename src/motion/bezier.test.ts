import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { expect, test } from 'vitest';
import { bezier } from './bezier';

test.each([
  [0.76, 0, 0.24, 1],
  [0.625, 0.05, 0, 1],
  [0.34, 1.56, 0.64, 1],
])('bezier(%d, %d, %d, %d) matches the GSAP plugin', (x1, y1, x2, y2) => {
  gsap.registerPlugin(CustomEase);
  const reference = CustomEase.create('reference', `${x1},${y1},${x2},${y2}`);
  const ease = bezier(x1, y1, x2, y2);
  for (let t = 0; t <= 1; t += 0.05) expect(ease(t)).toBeCloseTo(reference(t), 2);
});

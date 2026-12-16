import { describe, expect, it } from 'vitest';
import { gridTargets, inkTargets } from './targets';

const ink = (width: number, height: number, inked: (x: number, y: number) => boolean) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) if (inked(x, y)) data[(y * width + x) * 4 + 3] = 255;
  return { data, width, height, scale: 1 };
};

describe('inkTargets', () => {
  it('only lands on inked pixels, in centred coordinates with y up', () => {
    const out = inkTargets(
      ink(100, 50, (x, y) => x >= 80 && y < 10),
      500,
    );
    for (let i = 0; i < 500; i++) {
      expect(out[i * 4]).toBeGreaterThanOrEqual(30);
      expect(out[i * 4]).toBeLessThanOrEqual(50);
      expect(out[i * 4 + 1]).toBeGreaterThanOrEqual(15);
      expect(out[i * 4 + 1]).toBeLessThanOrEqual(25);
    }
  });

  it('orders the compile sweep from left to right', () => {
    const out = inkTargets(
      ink(100, 10, () => true),
      400,
    );
    for (let i = 0; i < 400; i++) {
      const x = (out[i * 4] as number) + 50;
      expect(out[i * 4 + 3]).toBeCloseTo(x / 100, 1);
    }
  });

  it('survives an empty canvas', () => {
    expect(
      inkTargets(
        ink(10, 10, () => false),
        4,
      ),
    ).toEqual(new Float32Array(16));
  });
});

describe('gridTargets', () => {
  it('puts every point on a grid line', () => {
    const out = gridTargets(1440, 900, 72, 1000);
    const onLine = (v: number) => Math.abs(v / 72 - Math.round(v / 72)) < 1e-4;
    for (let i = 0; i < 1000; i++)
      expect(onLine(out[i * 4] as number) || onLine(out[i * 4 + 1] as number)).toBe(true);
  });
});

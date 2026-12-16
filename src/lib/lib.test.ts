import { describe, expect, it } from 'vitest';
import { counterValue, createLoadProgress } from './loadProgress';
import { pickMode } from './renderMode';

const good = { reducedMotion: false, webgl: true, saveData: false, cores: 8 };

describe('pickMode', () => {
  it.each([
    [{}, 'full'],
    [{ cores: 4 }, 'lite'],
    [{ saveData: true }, 'static'],
    [{ webgl: false }, 'static'],
    [{ reducedMotion: true }, 'static'],
  ] as const)('%o → %s', (signals, mode) => {
    expect(pickMode({ ...good, ...signals })).toBe(mode);
  });
});

describe('load progress', () => {
  it('reaches exactly 1 only when every milestone is in', () => {
    const progress = createLoadProgress();
    progress.mark('fonts');
    progress.mark('fonts');
    expect(progress.value()).toBe(0.25);
    (['scene', 'targets', 'frame'] as const).forEach(progress.mark);
    expect(progress.value()).toBe(1);
  });

  it('counter waits for whichever is slower, loading or the beat', () => {
    expect(counterValue(0.25, 5, 1.6)).toBe(25);
    expect(counterValue(1, 0.8, 1.6)).toBe(50);
    expect(counterValue(1, 9, 1.6)).toBe(100);
  });
});

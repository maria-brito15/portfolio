import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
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

describe('_redirects', () => {
  const rules = readFileSync('public/_redirects', 'utf8')
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'))
    .map((line) => line.trim().split(/\s+/));
  const pages = ['/', '/sobre', '/projetos', '/en', '/en/about', '/en/projects'];
  const sections = ['contact', 'services', 'backstage'];

  it('sends every old or translated address to a page that exists, before the 404 rules', () => {
    const firstMissing = rules.findIndex(([, , code]) => code === '404');
    rules.forEach(([from, to = '', code], i) => {
      if (code === '404') return;
      expect(i, from).toBeLessThan(firstMissing);
      expect(code, from).toBe('301');
      const [path = '', hash] = to.split('#');
      expect(pages.includes(path) || /^\/(en\/)?(projetos|projects)\/:splat$/.test(path), to).toBe(
        true,
      );
      if (hash) expect(sections, to).toContain(hash);
    });
  });

  it('names each section a redirect points at', () => {
    for (const id of sections) {
      const found = ['Finale', 'Services', 'Backstage'].some((file) =>
        readFileSync(`src/sections/acts/${file}.tsx`, 'utf8').includes(`id="${id}"`),
      );
      expect(found, id).toBe(true);
    }
  });
});

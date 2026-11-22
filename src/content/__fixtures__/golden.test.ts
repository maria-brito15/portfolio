// T1.1 (spec 006): os dourados existem, têm cabeçalho com o hash de origem e as contagens batem com
// o código antigo (design §9.1; 15 h2 = 14 seções + "Escopo deste material", G-01).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { GoldenFile } from '../../../scripts/freezeCaseGolden.test';
import type { Lang } from '../../types';

const read = (lang: Lang): GoldenFile =>
  JSON.parse(readFileSync(join(__dirname, `case-whatsapp-dispatcher.golden.${lang}.json`), 'utf8'));

describe('dourado do caso (T1.1)', () => {
  for (const lang of ['pt', 'en'] as const) {
    describe(lang, () => {
      const golden = read(lang);

      it('tem cabeçalho com o hash do commit de origem e as linhas', () => {
        expect(golden.commit).toMatch(/^[0-9a-f]{7,}$/);
        expect(golden.lang).toBe(lang);
        expect(golden.lines.length).toBeGreaterThan(300);
        expect(golden.lines.every((line) => /^[A-Za-z0-9]+: \S/.test(line))).toBe(true);
      });

      it('as contagens batem com o código antigo', () => {
        expect(golden.counts).toMatchObject({
          h1: 1,
          h2: 15,
          h3: 3,
          tables: 3,
          tech: 14,
          callouts: 2,
          examples: 2,
          tocItems: 14,
        });
      });

      it('as contagens de tag das linhas batem com as de elemento', () => {
        const byLabel = (label: string) =>
          golden.lines.filter((line) => line.startsWith(`${label}: `)).length;

        expect(byLabel('h2')).toBe(15);
        expect(byLabel('h3')).toBe(3);
        expect(byLabel('tech')).toBe(14);
        expect(byLabel('callout')).toBe(2);
      });
    });
  }
});

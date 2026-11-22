// Spec 006, T4.1: o texto de interface do caso é igual ao do código antigo e tem PT e EN.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { diffKeys, parityLine } from '../../scripts/parity';
import type { GoldenFile } from '../../scripts/freezeCaseGolden.test';
import type { Lang } from '../types';
import { caseText } from './caseText';

const golden = (lang: Lang): string[] =>
  (
    JSON.parse(
      readFileSync(
        join(__dirname, `../content/__fixtures__/case-whatsapp-dispatcher.golden.${lang}.json`),
        'utf8',
      ),
    ) as GoldenFile
  ).lines;

describe('textos do caso (caseText.ts), T4.1', () => {
  it('PT e EN têm as mesmas chaves, sem texto vazio nem tipo diferente', () => {
    expect(
      diffKeys(caseText.pt, caseText.en).map((p) => parityLine('src/i18n/caseText.ts', p)),
    ).toEqual([]);
  });

  it.each(['pt', 'en'] as const)(
    '%s: cada texto de interface é igual à linha correspondente do dourado',
    (lang) => {
      const lines = golden(lang);
      const t = caseText[lang];
      const expected: [string, string][] = [
        ['tocLabel', t.index],
        ['h2', t.scope],
        ['span', t.tech],
        ['th', t.decisions.decision],
        ['th', t.decisions.gain],
        ['th', t.decisions.cost],
        ['a', t.back],
        ['a', t.talk],
      ];

      for (const [label, value] of expected) expect(lines).toContain(`${label}: ${value}`);
    },
  );

  it('o rótulo técnico e os botões aparecem no dourado do número certo de vezes', () => {
    for (const lang of ['pt', 'en'] as const) {
      const lines = golden(lang);

      expect(lines.filter((l) => l === `span: ${caseText[lang].tech}`)).toHaveLength(14);
      // "Voltar" aparece no topo e no fim da página; "conversar" só no fim.
      expect(lines.filter((l) => l === `a: ${caseText[lang].back}`)).toHaveLength(2);
      expect(lines.filter((l) => l === `a: ${caseText[lang].talk}`)).toHaveLength(1);
    }
  });
});

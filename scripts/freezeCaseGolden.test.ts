// @vitest-environment jsdom
// T1.1 (spec 006, TD-006, design §9.1 passo 1): congela o texto do estudo de caso ANTES de qualquer
// mudança. Não há `tsx` no repositório (TD-005), então o congelador é um teste do vitest que renderiza
// os dois componentes antigos (`WhatsAppDispatcherPt` e `...En`, que trazem também o texto de
// interface; a página `CaseStudy` só escolhe um dos dois) com `renderToStaticMarkup`, lê o HTML
// com o jsdom e grava a lista de linhas `etiqueta: texto`. Renderiza os componentes direto, não a
// página, para o teste seguir valendo depois que a T4.6 reescrever `CaseStudy`.
//
// Regime: grava o arquivo só se ele ainda não existe (ou com `CASE_GEN=1`); nas demais execuções só
// confere o que está gravado. Sem `skip`/`todo`. Sai na T6.1 (fica no histórico do git).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createElement, type FunctionComponent, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { extractLines } from '../src/content/__fixtures__/normalize';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import WhatsAppDispatcherEn from '../src/pages/case-study/WhatsAppDispatcherEn';
import WhatsAppDispatcherPt from '../src/pages/case-study/WhatsAppDispatcherPt';
import { RouterProvider } from '../src/router';
import type { Lang } from '../src/types';

const ROOT = join(__dirname, '..');
const FIXTURES = 'src/content/__fixtures__';

const PATHS: Record<Lang, string> = {
  pt: '/estudos-de-caso/whatsapp-dispatcher',
  en: '/en/case-studies/whatsapp-dispatcher',
};

export interface GoldenFile {
  /** Commit em que o código antigo (os dois componentes) ainda existia. */
  commit: string;
  lang: Lang;
  source: string;
  counts: Record<string, number>;
  lines: string[];
}

export const goldenPath = (lang: Lang) =>
  `${FIXTURES}/case-whatsapp-dispatcher.golden.${lang}.json`;

function currentCommit(): string {
  return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT }).toString().trim();
}

// O tipo de props de `RouterProvider` exige `children` dentro do objeto; aqui eles vão como argumento.
const Router = RouterProvider as FunctionComponent<{ initial: string; children?: ReactNode }>;

function renderOld(lang: Lang): Element {
  const html = renderToStaticMarkup(
    createElement(
      Router,
      { initial: PATHS[lang] },
      createElement(
        LanguageProvider,
        null,
        createElement(lang === 'pt' ? WhatsAppDispatcherPt : WhatsAppDispatcherEn),
      ),
    ),
  );
  const doc = new DOMParser().parseFromString(
    `<!doctype html><body><div id="root">${html}</div></body>`,
    'text/html',
  );

  return doc.getElementById('root')!;
}

const COUNTED: Record<string, string> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  tables: 'table',
  rows: 'tr',
  tech: '.case-tech',
  callouts: '.case-callout',
  examples: '.case-example',
  tocItems: '.case-toc li',
  code: 'code',
};

function freeze(lang: Lang): GoldenFile {
  const root = renderOld(lang);

  return {
    commit: currentCommit(),
    lang,
    source: 'src/pages/case-study/WhatsAppDispatcher' + (lang === 'pt' ? 'Pt' : 'En') + '.tsx',
    counts: Object.fromEntries(
      Object.entries(COUNTED).map(([name, selector]) => [
        name,
        root.querySelectorAll(selector).length,
      ]),
    ),
    lines: extractLines(root),
  };
}

describe('congelador do dourado do caso (T1.1)', () => {
  for (const lang of ['pt', 'en'] as const) {
    it(`${lang}: grava (se novo ou CASE_GEN=1) e confere o texto do código antigo`, () => {
      const file = join(ROOT, goldenPath(lang));
      const fresh = freeze(lang);

      if (!existsSync(file) || process.env.CASE_GEN === '1') {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, JSON.stringify(fresh, null, 2) + '\n', 'utf8');
      }

      const saved = JSON.parse(readFileSync(file, 'utf8')) as GoldenFile;

      // O hash de origem não entra na comparação (HEAD muda a cada commit); o resto sim.
      expect({ ...saved, commit: '' }).toEqual({ ...fresh, commit: '' });
    });
  }
});

// Spec 006, T5.1 (FR-007, US-003, TD-006, design §9.1 passos 3 e 4): o texto da página NOVA é igual
// ao do código antigo, congelado nos dourados antes de qualquer mudança. A mesma função de extração
// e a mesma normalização (`__fixtures__/normalize.ts`) valem para os dois lados.
//
// Diferenças declaradas (e só estas; qualquer outra falha):
//  1. o termo (ou a decisão) de uma tabela era `td` e agora é `th scope="row"`: a linha vale como
//     "célula de termo" (a etiqueta `td`);
//  2. o `<br>` virou separação de parágrafo (cada parágrafo de um `Flow` é um `<p>` dentro do
//     contêiner): o `p` filho de `li`/`td`/`th`/`dd`/`callout`/`tech` não gera linha, e o texto do
//     contêiner, normalizado, é o mesmo;
//  3. o índice mudou de lugar no DOM (agora depois do escopo, antes do artigo, design §3): é
//     comparado à parte, como um bloco, e o resto da página na ordem de sempre.
// O dourado nunca é regerado para fazer este teste passar.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import type { GoldenFile } from './__fixtures__/goldenFile';
import { LanguageProvider } from '../i18n/LanguageContext';
import CaseStudy from '../pages/CaseStudy';
import { RouterProvider } from '../router';
import type { Lang } from '../types';
import { cases } from './cases';
import { extractLines } from './__fixtures__/normalize';

// O `<head>` não é texto da página: sem a importação preguiçosa do SEO, que terminaria depois do teste.
vi.mock('../hooks/useDocumentMeta', () => ({ useDocumentMeta: () => {} }));

const PATHS: Record<Lang, string> = {
  pt: '/estudos-de-caso/whatsapp-dispatcher',
  en: '/en/case-studies/whatsapp-dispatcher',
};

const golden = (lang: Lang): GoldenFile =>
  JSON.parse(
    readFileSync(
      join(__dirname, `__fixtures__/case-whatsapp-dispatcher.golden.${lang}.json`),
      'utf8',
    ),
  );

/** Primeira diferença entre duas listas de linhas, com o trecho e o idioma; `null` se iguais. */
export function firstDifference(lang: Lang, expected: string[], actual: string[]): string | null {
  const length = Math.max(expected.length, actual.length);

  for (let index = 0; index < length; index++) {
    if (expected[index] !== actual[index]) {
      return [
        `[${lang}] linha ${index}:`,
        `  esperado (dourado): ${expected[index] ?? '(fim da lista)'}`,
        `  recebido (página):  ${actual[index] ?? '(fim da lista)'}`,
      ].join('\n');
    }
  }

  return null;
}

// Mesmos seletores de contagem do congelador (antigo scripts/freezeCaseGolden.test.ts, removido na T6.1).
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

interface Rendered {
  toc: string[];
  rest: string[];
  counts: Record<string, number>;
}

function renderPage(lang: Lang): Rendered {
  window.history.replaceState(null, '', PATHS[lang]);

  const { container, unmount } = render(
    <RouterProvider initial={PATHS[lang]}>
      <LanguageProvider>
        <CaseStudy />
      </LanguageProvider>
    </RouterProvider>,
  );
  const counts = Object.fromEntries(
    Object.entries(COUNTED).map(([name, selector]) => [
      name,
      container.querySelectorAll(selector).length,
    ]),
  );
  const toc = extractLines(container.querySelector('.case-toc')!);
  const copy = container.cloneNode(true) as HTMLElement;

  copy.querySelector('.case-toc')!.remove();

  const rest = extractLines(copy);

  unmount();

  return { toc, rest, counts };
}

/** O dourado partido em índice (do início até o 1º "← Voltar", exclusive) e o resto. */
function splitGolden(lang: Lang, lines: string[]) {
  const back = lines.findIndex((line) => line.startsWith('a: ← ') || line.startsWith('a: ←'));

  return { toc: lines.slice(0, back), rest: lines.slice(back) };
}

describe.each(['pt', 'en'] as const)('equivalência de texto com o código antigo (%s)', (lang) => {
  const gold = golden(lang);
  const { toc: goldToc, rest: goldRest } = splitGolden(lang, gold.lines);

  it('o dourado tem o formato esperado (índice no começo: 1 título + 14 × li/a)', () => {
    expect(goldToc[0]).toMatch(/^tocLabel: /);
    expect(goldToc).toHaveLength(1 + 14 * 2);
    expect(goldRest[0]).toMatch(/^a: ←/);
    expect(goldRest.length).toBeGreaterThan(300);
  });

  it('(a) a sequência de textos de bloco da página é igual à do dourado, linha a linha', () => {
    const page = renderPage(lang);

    expect(firstDifference(lang, goldRest, page.rest)).toBeNull();
    expect(page.rest).toHaveLength(goldRest.length);
  });

  it('(a) o índice, como bloco: mesmos rótulos, na mesma ordem', () => {
    const page = renderPage(lang);

    expect(firstDifference(lang, goldToc, page.toc)).toBeNull();
  });

  it('(b) as contagens de h2, h3, li, linhas de tabela, code e itens do índice batem', () => {
    const page = renderPage(lang);

    expect(page.counts).toEqual(gold.counts);
    expect(page.counts).toMatchObject({ h2: 15, h3: 3, tables: 3, tocItems: 14, tech: 14 });

    const count = (lines: string[], label: string) =>
      lines.filter((line) => line.startsWith(`${label}: `)).length;
    const goldAll = [...goldToc, ...goldRest];
    const pageAll = [...page.toc, ...page.rest];

    for (const label of ['h2', 'h3', 'li', 'th', 'td', 'code', 'strong', 'em', 'dt', 'dd']) {
      expect(count(pageAll, label), label).toBe(count(goldAll, label));
    }
  });
});

describe('o teste reprova de verdade (FR-007, critério da T5.1)', () => {
  // Altera UM caractere do conteúdo, em memória, e restaura no fim.
  function withMutation<T>(mutate: () => () => void, run: () => T): T {
    const restore = mutate();

    try {
      return run();
    } finally {
      restore();
    }
  }

  it('um caractere trocado num parágrafo aponta o trecho e o idioma', () => {
    const kase = cases[0]!;
    const block = kase.sections[1]!.blocks[0]!;

    if (block.kind !== 'p') throw new Error('esperado parágrafo');

    const original = block.text.pt[0];

    const page = withMutation(
      () => {
        block.text.pt[0] = (original as string).replace('Um sistema', 'Um sistemA');

        return () => {
          block.text.pt[0] = original!;
        };
      },
      () => renderPage('pt'),
    );
    const { rest } = splitGolden('pt', golden('pt').lines);
    const diff = firstDifference('pt', rest, page.rest);

    expect(diff).toContain('[pt]');
    expect(diff).toContain('esperado (dourado): p: Um sistema de disparo de WhatsApp');
    expect(diff).toContain('recebido (página):  p: Um sistemA de disparo de WhatsApp');
  });

  it('um texto de interface trocado (rótulo do índice) também falha, no índice', () => {
    const kase = cases[0]!;
    const original = kase.sections[2]!.tocLabel.en;

    const page = withMutation(
      () => {
        kase.sections[2]!.tocLabel.en = `${original}.`;

        return () => {
          kase.sections[2]!.tocLabel.en = original;
        };
      },
      () => renderPage('en'),
    );
    const { toc } = splitGolden('en', golden('en').lines);

    expect(firstDifference('en', toc, page.toc)).toContain(`${original}.`);
  });

  it('linha a mais ou a menos é diferença (fim da lista)', () => {
    expect(firstDifference('pt', ['p: a'], ['p: a', 'p: b'])).toContain('(fim da lista)');
    expect(firstDifference('en', ['p: a', 'p: b'], ['p: a'])).toContain('(fim da lista)');
    expect(firstDifference('en', ['p: a'], ['p: a'])).toBeNull();
  });

  it('depois da mutação restaurada, a página volta a ser igual ao dourado', () => {
    const { rest } = splitGolden('pt', golden('pt').lines);

    expect(firstDifference('pt', rest, renderPage('pt').rest)).toBeNull();
  });
});

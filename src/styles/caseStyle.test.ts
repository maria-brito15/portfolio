// Spec 006, T4.7 (TD-008, TD-012, EC-09, EC-11, NFR-003): o CSS do caso usa só tokens, destaca o item
// atual do índice além da cor, rola a tabela dentro da região e põe o índice na lateral só em tela
// larga. `styles.test.ts`, `contrast.test.ts` e `state.test.ts` (002) já varrem este arquivo; aqui
// ficam as regras próprias do caso.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(process.cwd(), 'src/styles/case-study.css'), 'utf8');
const code = css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Corpo da primeira regra (fora de @media) cujo seletor contém `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = code.match(new RegExp(`(?:^|\\})\\s*[^{}]*${escaped}[^{}]*\\{([^{}]*)\\}`));

  return match?.[1] ?? '';
}

describe('CSS do estudo de caso (T4.7)', () => {
  it('só tokens: nenhum hex, rgb, hsl, nome de cor, degradê nem color-mix escrito à mão', () => {
    expect(code).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(code).not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\(/i);
    expect(code).not.toMatch(/gradient\(/i);
    expect(code).not.toMatch(/:\s*(?:white|black|red|blue|green|gray|grey)\b/i);
  });

  it('as cores citadas são tokens da matriz de contraste (sem os tokens legados)', () => {
    const used = new Set([...code.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]!));
    const legacy = ['--text-2', '--dim', '--info', '--surface-2', '--surface-3', '--border'];

    expect(legacy.filter((token) => used.has(token))).toEqual([]);
  });

  it('o item atual do índice muda peso e sublinhado, não só a cor (FR-004, FR-040)', () => {
    const body = rule(".case-toc a[aria-current='location']");

    expect(body).toMatch(/font-weight:\s*700/);
    expect(body).toMatch(/text-decoration:\s*underline/);
    // a regra é uma das de estado que `state.test.ts` (002) examina: seletor `[aria-current`
    expect(code).toContain('[aria-current');
  });

  it('nenhum scroll-behavior smooth (EC-11); o movimento reduzido vem de base.css', () => {
    expect(code).not.toMatch(/scroll-behavior/);
    expect(code).not.toMatch(/transition|animation/);
  });

  it('a tabela rola dentro do contêiner e o contêiner tem foco visível (EC-09)', () => {
    expect(rule('.case-table-wrap')).toMatch(/overflow-x:\s*auto/);
    expect(code).toMatch(
      /\.case-table-wrap:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--accent\)/,
    );
  });

  it('o índice é lateral e fixo só a partir de 1024 px; abaixo, uma coluna', () => {
    const wide = code.match(/@media \(min-width: 1024px\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';

    expect(wide).toMatch(/grid-template-columns:\s*15rem/);
    expect(wide).toMatch(/\.case-shell > \.case-toc\s*\{[^}]*position:\s*sticky/);
    expect(rule('.case-shell')).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/);
    expect(rule('.case-toc')).not.toMatch(/position:\s*sticky/);
  });

  it('as âncoras têm scroll-margin-top pela altura do cabeçalho', () => {
    expect(code).toMatch(/\.case-body h2\s*\{[^}]*scroll-margin-top:\s*calc\(var\(--top-h\)/);
  });

  it('nenhum trecho de código alarga a página: overflow-wrap no contêiner', () => {
    expect(rule('.case-shell')).toMatch(/overflow-wrap:\s*anywhere/);
  });
});

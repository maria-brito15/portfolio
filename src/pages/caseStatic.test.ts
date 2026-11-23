// Spec 006, T5.3 (V-12, V-14, V-15; FR-009, NFR-001, NFR-002): o caso sai completo no HTML
// pré-renderizado (sem hidratação), nenhum HTML é injetado e a página não puxa código de outras
// páginas. Roda no projeto `unit` (Node). O orçamento do chunk é medido no build de prova (evidence.md).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cases } from '../content/cases';
import { renderRoute } from '../entry-server';
import { routeById } from '../data/routes';

const kase = cases[0]!;
const route = routeById(kase.route)!;
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;

describe('HTML estático do caso (FR-009, V-12)', () => {
  it.each([
    ['pt', route.path],
    ['en', route.enPath],
  ] as const)('%s: o HTML da rota já traz 15 h2, 3 tabelas e o índice', async (_lang, path) => {
    const page = await renderRoute(path);

    expect(page.status).toBe(200);
    expect(page.routeId).toBe(kase.route);
    expect(count(page.html, /<h2[ >]/g)).toBe(15);
    expect(count(page.html, /<table[ >]/g)).toBe(3);
    expect(count(page.html, /<nav[ >]/g)).toBeGreaterThanOrEqual(1);
    expect(page.html).toContain('<nav class="case-toc"');
    // nada de "carregando" no lugar do corpo: o `lazy` foi resolvido no servidor.
    expect(page.html).not.toMatch(/<template id="B:/);
  });
});

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    if (statSync(path).isDirectory()) return sources(path);

    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe('sem HTML injetado (V-14)', () => {
  it('nenhum dangerouslySetInnerHTML em src/components/case nem em CaseStudy.tsx', () => {
    const root = join(__dirname, '..');
    const files = [...sources(join(root, 'components', 'case')), join(__dirname, 'CaseStudy.tsx')];

    expect(files.length).toBeGreaterThan(5);

    for (const file of files) {
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');

      expect(code, file).not.toMatch(/dangerouslySetInnerHTML|\.innerHTML/);
    }
  });
});

describe('a página não puxa código de outras páginas (V-15)', () => {
  it('CaseStudy.tsx só importa de components/case, content/cases, data, hooks, i18n, router e styles', () => {
    const source = readFileSync(join(__dirname, 'CaseStudy.tsx'), 'utf8');
    const imports = [...source.matchAll(/from '([^']+)'/g)].map((m) => m[1]!);

    expect(imports.length).toBeGreaterThan(5);

    for (const spec of imports) {
      expect(spec, spec).not.toMatch(/^\.\/|\/pages\/|case-study|content\/registry|^zod$/);
    }
  });

  it('a rota do caso continua um chunk próprio (lazy) em lazyPages', () => {
    const source = readFileSync(join(__dirname, 'lazyPages.ts'), 'utf8');

    expect(source).toMatch(/import\('\.\/CaseStudy'\)/);
    expect(existsSync(join(__dirname, 'CaseStudy.tsx'))).toBe(true);
  });
});

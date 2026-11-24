import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// T4.1 (spec 007, TD-006, V-04, R-005): `print.css` existe, tem `@page`, oculta só seletores que
// existem no código da casca, evita cortar itens, não usa hex e imprime o endereço do link externo.
// O CSS não roda no vitest: a impressão real é provada na T5.3.
const root = process.cwd();
const css = readFileSync(join(root, 'src', 'styles', 'print.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    if (statSync(path).isDirectory()) return sourceFiles(path);

    return /\.tsx$/.test(name) && !/\.test\.tsx$/.test(name) ? [path] : [];
  });
}

const code = sourceFiles(join(root, 'src'))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');

// Seletores da regra que esconde a casca e os controles (o bloco com `display: none`).
const hideRule = css.match(/([^{}]+)\{\s*display:\s*none\s*!important;\s*\}/)?.[1] ?? '';
const hidden = hideRule
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

describe('print.css (FR-003, TD-006)', () => {
  it('define a página A4 com margem de 16 mm', () => {
    expect(css).toMatch(/@page\s*\{[^}]*size:\s*A4;[^}]*margin:\s*16mm;/);
  });

  it('tem uma regra @media print e a fonte em 10,5 pt com entrelinha 1,4', () => {
    expect(css).toMatch(/@media print/);
    expect(css).toMatch(/font-size:\s*10\.5pt/);
    expect(css).toMatch(/line-height:\s*1\.4/);
    expect(css).toMatch(/orphans:\s*3/);
    expect(css).toMatch(/widows:\s*3/);
  });

  it('a lista de seletores ocultos não está vazia e cobre a casca da 002', () => {
    for (const name of [
      '.deco-stripe',
      '.skip-link',
      '.lang-offer',
      '.hdr',
      '.credits',
      '.doc-toc',
      '.doc-actions',
      '.expandable-more',
      '.palette',
    ]) {
      expect(hidden, name).toContain(name);
    }
  });

  it('cada seletor de classe oculto existe no código (R-005: falha se ficar obsoleto)', () => {
    const classes = hidden.filter((s) => /^\.[\w-]+$/.test(s)).map((s) => s.slice(1));

    expect(classes.length).toBeGreaterThan(8);

    for (const name of classes) {
      const used = new RegExp(`className=[^\\n]*(?<![\\w-])${name}(?![\\w-])`).test(code);

      expect(used, `.${name} não aparece em nenhum className`).toBe(true);
    }
  });

  it('break-inside: avoid nos itens e break-after: avoid nos títulos', () => {
    expect(css).toMatch(/\.xp-card,\s*\.doc-entry\s*\{\s*break-inside:\s*avoid;/);
    expect(css).toMatch(/h2,\s*h3\s*\{\s*break-after:\s*avoid;/);
  });

  it('preto sobre branco, links sublinhados e chip sem fundo', () => {
    expect(css).toMatch(/background:\s*white\s*!important/);
    expect(css).toMatch(/color:\s*black\s*!important/);
    expect(css).toMatch(/\.doc a\s*\{[^}]*text-decoration:\s*underline/);
    expect(css).toMatch(/\.chip\s*\{\s*background:\s*none/);
  });

  it('os recolhidos abrem na impressão', () => {
    expect(css).toMatch(
      /\.expandable\[data-ready\] \.expandable-body\.clamped\s*\{[^}]*display:\s*block/,
    );
    expect(css).toMatch(/-webkit-line-clamp:\s*unset/);
  });

  it('o endereço aparece depois de cada link externo (Q-D4)', () => {
    expect(css).toMatch(/a\[href\^='https'\]::after\s*\{[^}]*content:\s*' \(' attr\(href\) '\)'/);
  });

  it('nenhum valor hex (o styles.test.ts proíbe fora de tokens.css)', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it('a página do currículo importa print.css', () => {
    const page = readFileSync(join(root, 'src', 'pages', 'Resume.tsx'), 'utf8');

    expect(page).toMatch(/import '\.\.\/styles\/print\.css';/);
  });

  it('nenhum @media print do currículo fora de print.css', () => {
    const resume = readFileSync(join(root, 'src', 'styles', 'resume.css'), 'utf8');

    expect(resume).not.toMatch(/@media print/);
  });
});

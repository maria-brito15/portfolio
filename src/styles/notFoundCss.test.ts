import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Spec 009, T0.2: terminal.css sai do main.tsx na T3.3. Toda classe `term-*`/`t-*`/`not-found-*` (e
// `sr-only`) que a 404, o Prompt ou qualquer página fora de src/terminal/ usa precisa estar definida
// em outro CSS do 1º acesso, não só em terminal.css.
const root = process.cwd();
const stylesDir = join(root, 'src', 'styles');
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8');
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

const definedIn = (css: string) =>
  new Set([...strip(css).matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]));

const otherCss = readdirSync(stylesDir)
  .filter((f) => f.endsWith('.css') && f !== 'terminal.css')
  .map((f) => strip(read('src', 'styles', f)))
  .join('\n');
const definedOutside = definedIn(otherCss);
const terminalCss = definedIn(read('src', 'styles', 'terminal.css'));

const OURS = /^(term-|t-|not-found-)|^sr-only$/;
const OWN_PREFIX_ONLY_TERMINAL = new Set(['term']); // `.term` é a moldura do terminal, não é usada fora

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);

    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }

  return out;
}

// Classes citadas em className="..." (literal) por arquivos de produção fora de src/terminal/.
function classesOf(source: string): string[] {
  const out: string[] = [];

  for (const m of source.matchAll(/className=(?:"([^"]*)"|\{?\s*[`'"]([^`'"]*)[`'"])/g)) {
    out.push(...(m[1] ?? m[2] ?? '').split(/\s+/).filter(Boolean));
  }

  return out;
}

const outsideTerminalFiles = walk(join(root, 'src')).filter((f) => {
  const rel = f.split('\\').join('/');

  return (
    /\.tsx$/.test(rel) &&
    !/\.test\./.test(rel) &&
    !rel.includes('/src/terminal/') &&
    // a página do terminal vive no mesmo chunk do Terminal, que importa terminal.css (T3.1)
    !rel.endsWith('/src/pages/TerminalPage.tsx')
  );
});

describe('classes de terminal.css usadas fora do terminal', () => {
  it('as da 404 e do Prompt (lista fixa) estão definidas fora de terminal.css', () => {
    const fromFiles = [
      ...classesOf(read('src', 'pages', 'NotFound.tsx')),
      ...classesOf(read('src', 'terminal', 'Prompt.tsx')),
    ].filter((c) => OURS.test(c));
    const fixed = [
      'term-line',
      'not-found-cmd',
      'not-found-suggest',
      't-input',
      't-err',
      't-dim',
      't-prompt',
      't-user',
      't-path',
    ];

    for (const c of [...new Set([...fixed, ...fromFiles])]) {
      expect(definedOutside.has(c), `.${c} só existe em terminal.css`).toBe(true);
    }
  });

  it('as usadas por Home, páginas de informação, GitHub e overlays também (t-accent, t-kv, t-group, term-input, sr-only)', () => {
    for (const c of ['t-accent', 't-kv', 't-group', 'term-input', 'sr-only', 't-dim']) {
      expect(definedOutside.has(c), `.${c} só existe em terminal.css`).toBe(true);
    }
  });

  it('toda classe de terminal.css citada em className de arquivo fora de src/terminal/ está definida fora dele', () => {
    const missing: string[] = [];

    for (const f of outsideTerminalFiles) {
      for (const c of classesOf(readFileSync(f, 'utf8'))) {
        if (!terminalCss.has(c) || OWN_PREFIX_ONLY_TERMINAL.has(c)) continue;
        if (!definedOutside.has(c)) missing.push(`${f.split('\\').join('/')}: .${c}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('a regra do seletor não ficou duplicada: as classes movidas não têm mais regra própria em terminal.css', () => {
    const own = strip(read('src', 'styles', 'terminal.css'));

    for (const sel of [
      '.sr-only',
      '.term-line',
      '.t-prompt',
      '.t-user',
      '.t-path',
      '.t-input',
      '.t-dim',
      '.t-accent',
      '.t-err',
      '.term-input',
      '.t-kv',
      '.t-group',
      '.not-found-cmd',
      '.not-found-suggest',
    ]) {
      // Só pode aparecer como parte de seletor composto mais específico (ex.: `.t-neofetch .t-kv`,
      // `.term-entry > *:not(.term-line)`), nunca como seletor inicial de regra própria.
      const alone = new RegExp(`(^|[},;]\\s*)${sel.replace('.', '\\.')}(?![\\w-])[^{]*\\{`, 'm');

      expect(alone.test(own), `${sel} tem regra própria em terminal.css`).toBe(false);
    }
  });
});

// Mede o gzip do JavaScript e do CSS que o HTML da `/_prova` referencia (spec 002, T5.3, TD-019):
// `<script src>`, `<link rel="modulepreload">` e `<link rel="stylesheet">`, sem repetir arquivo.
// Falha (exit 1) se o JS passar de 100 KB ou o CSS de 20 KB (KB = 1000 bytes, como o `vite build`).
// Uso: `node scripts/measureBundle.mjs dist-prova [--pages a.html,b.html] [--max-js N] [--max-css N]`
// (spec 005, T5.2: `--pages` mede as páginas do catálogo; os limites, em bytes, só se passam
// explicitamente, nunca são editados em silêncio).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

export const LIMITS = { js: 100_000, css: 20_000 };
// Spec 009, T5.2 (TD-011, DQ-005): código do terminal (gzip, sem React nem chunks compartilhados),
// CSS do terminal e lançador da 404. Os números são os da spec; só mudam com a Duda.
export const TERMINAL_LIMITS = { js: 10_000, css: 3_000, launcher: 1_000 };
const PAGES = ['_prova.html', 'en/_prova.html'];

/** Arquivos locais (`/static/…`) que o HTML pede, por tipo, sem repetição. */
export function referencedAssets(html) {
  const js = new Set();
  const css = new Set();
  const local = (href) =>
    href && href.startsWith('/') && !href.startsWith('//') ? href : undefined;

  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
    const href = local(m[1]);

    if (href && /\.m?js$/.test(href)) js.add(href);
  }
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0];
    const href = local(tag.match(/\bhref="([^"]+)"/)?.[1]);

    if (!href) continue;
    if (/rel="modulepreload"/.test(tag) && /\.m?js$/.test(href)) js.add(href);
    if (/rel="stylesheet"/.test(tag) && /\.css$/.test(href)) css.add(href);
  }

  return { js: [...js], css: [...css] };
}

const gz = (file) => gzipSync(readFileSync(file)).length;

export function measureHtml(dir, page) {
  const html = readFileSync(join(dir, page), 'utf8');
  const assets = referencedAssets(html);
  const sum = (list) => list.reduce((total, href) => total + gz(join(dir, href)), 0);

  return { page, js: sum(assets.js), css: sum(assets.css), files: assets };
}

export function judge(results, limits = LIMITS) {
  const problems = [];

  for (const r of results) {
    if (r.js > limits.js) problems.push(`${r.page}: JS ${r.js} B gzip > ${limits.js} B`);
    if (r.css > limits.css) problems.push(`${r.page}: CSS ${r.css} B gzip > ${limits.css} B`);
  }

  return problems;
}

/**
 * Mede o que é do terminal (spec 009, T5.2) em `dir` (`dist-prova`): JS = `TerminalPage-*.js` e
 * `Terminal-*.js` que `terminal.html` referencia; CSS = `Terminal-*.css` dessa página; lançador =
 * `static/NotFoundTerminal-*.js`. Chunks de conteúdo e compartilhados ficam de fora.
 */
export function measureTerminal(dir, limits = TERMINAL_LIMITS, page = 'terminal.html') {
  const problems = [];
  const base = (href) => href.split('/').pop();
  const assets = existsSync(join(dir, page))
    ? referencedAssets(readFileSync(join(dir, page), 'utf8'))
    : { js: [], css: [] };
  const sum = (list) => list.reduce((total, href) => total + gz(join(dir, href)), 0);
  const jsFiles = assets.js.filter((h) => /^(TerminalPage|Terminal)-[^/]*\.js$/.test(base(h)));
  const cssFiles = assets.css.filter((h) => /^Terminal-[^/]*\.css$/.test(base(h)));
  const staticDir = join(dir, 'static');
  const launcherFiles = existsSync(staticDir)
    ? readdirSync(staticDir)
        .filter((f) => /^NotFoundTerminal-[^/]*\.js$/.test(f))
        .map((f) => `/static/${f}`)
    : [];
  const result = {
    js: sum(jsFiles),
    css: sum(cssFiles),
    launcher: sum(launcherFiles),
    files: { js: jsFiles, css: cssFiles, launcher: launcherFiles },
  };

  if (jsFiles.length === 0) problems.push(`${page}: chunk do terminal não encontrado`);
  if (cssFiles.length === 0) problems.push(`${page}: CSS do terminal não encontrado`);
  if (launcherFiles.length === 0)
    problems.push('lançador da 404 (NotFoundTerminal) não encontrado');
  if (result.js > limits.js) problems.push(`terminal: JS ${result.js} B gzip > ${limits.js} B`);
  if (result.css > limits.css)
    problems.push(`terminal: CSS ${result.css} B gzip > ${limits.css} B`);
  if (result.launcher > limits.launcher)
    problems.push(`lançador: ${result.launcher} B gzip > ${limits.launcher} B`);

  return { result, problems };
}

/** `main.tsx` não pode importar `terminal.css` (ele vive no chunk do terminal). */
export function mainImportsTerminalCss(source) {
  return /import\s+['"][^'"]*terminal\.css['"]/.test(source);
}

/** Lê `--pages`, `--max-js` e `--max-css` depois do diretório. Valor inválido lança. */
export function parseArgs(argv) {
  const [dir = 'dist-prova', ...rest] = argv;
  const options = { dir, pages: PAGES, limits: { ...LIMITS } };

  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i];
    const value = rest[i + 1];

    if (flag === '--terminal') {
      options.terminal = true;
      i -= 1;
      continue;
    }

    if (value === undefined) throw new Error(`${flag}: falta o valor`);
    if (flag === '--pages') options.pages = value.split(',').filter(Boolean);
    else if (flag === '--max-js' || flag === '--max-css') {
      const number = Number(value);

      if (!Number.isInteger(number) || number <= 0)
        throw new Error(`${flag}: ${value} não é um número de bytes`);
      options.limits[flag === '--max-js' ? 'js' : 'css'] = number;
    } else throw new Error(`argumento desconhecido: ${flag}`);
  }

  return options;
}

export function measureBundle(dir, { pages = PAGES, limits = LIMITS } = {}) {
  const results = pages.filter((p) => existsSync(join(dir, p))).map((p) => measureHtml(dir, p));

  if (results.length === 0) throw new Error(`${dir}: sem ${pages.join(', ')} (rode o build)`);

  const missing = pages.filter((p) => !existsSync(join(dir, p)));

  return {
    results,
    problems: [
      ...missing.map((p) => `${p}: página pedida não existe em ${dir}`),
      ...judge(results, limits),
    ],
  };
}

const isMain = Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  const { dir, pages, limits, terminal } = parseArgs(process.argv.slice(2));
  const { results, problems } = terminal
    ? { results: [], problems: [] }
    : measureBundle(dir, { pages, limits });

  if (terminal) {
    const t = measureTerminal(dir);
    const mainSource = readFileSync('src/main.tsx', 'utf8');

    console.log(
      `measureBundle: terminal: JS ${t.result.js} B gzip (${t.result.files.js.length} arquivos), CSS ${t.result.css} B gzip, lançador ${t.result.launcher} B gzip (limites ${TERMINAL_LIMITS.js}, ${TERMINAL_LIMITS.css}, ${TERMINAL_LIMITS.launcher} B)`,
    );
    problems.push(...t.problems);
    if (mainImportsTerminalCss(mainSource)) problems.push('src/main.tsx importa terminal.css');
    console.log(
      problems.length ? 'measureBundle: terminal ESTOUROU' : 'measureBundle: terminal OK',
    );
    for (const p of problems) console.error(`measureBundle: ${p}`);
    process.exit(problems.length ? 1 : 0);
  }

  for (const r of results) {
    console.log(
      `measureBundle: ${r.page}: JS ${(r.js / 1000).toFixed(1)} KB gzip (${r.files.js.length} arquivos), CSS ${(r.css / 1000).toFixed(1)} KB gzip (${r.files.css.length} arquivos)`,
    );
  }
  for (const p of problems) console.error(`measureBundle: ${p}`);
  console.log(
    problems.length
      ? 'measureBundle: ESTOUROU a meta (parar e propor à Duda, sem editar a meta)'
      : `measureBundle: OK (limites JS ${limits.js / 1000} KB, CSS ${limits.css / 1000} KB)`,
  );
  process.exit(problems.length ? 1 : 0);
}

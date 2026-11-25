// T5.3: `measureBundle` conta o gzip do JS e do CSS que o HTML da /_prova referencia e falha ao estourar.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import {
  judge,
  LIMITS,
  mainImportsTerminalCss,
  measureBundle,
  measureTerminal,
  parseArgs,
  referencedAssets,
  TERMINAL_LIMITS,
} from './measureBundle.mjs';

const HTML = `<html><head>
<script id="boot">inline()</script>
<link rel="modulepreload" href="/static/Prova-1.js" />
<link rel="stylesheet" crossorigin href="/static/index-1.css">
<link rel="preload" href="/fonts/a.woff2" as="font" />
<link rel="icon" href="/favicon.png" />
<link rel="stylesheet" href="https://externo.test/x.css">
<script type="module" crossorigin src="/static/index-1.js"></script>
<script type="module" src="/static/index-1.js"></script>
</head><body></body></html>`;

const made: string[] = [];
const write = (root: string, file: string, content: string) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), content);
};
const noisy = (n: number) =>
  Array.from({ length: n }, (_, i) => `v${(i * 2654435761) % 1000003}`).join(',');

afterAll(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

describe('referencedAssets', () => {
  it('pega script, modulepreload e stylesheet locais, sem repetir; ignora inline, fonte, ícone e externo', () => {
    expect(referencedAssets(HTML)).toEqual({
      js: ['/static/index-1.js', '/static/Prova-1.js'],
      css: ['/static/index-1.css'],
    });
  });
});

describe('measureBundle', () => {
  function dist(js: string, css: string) {
    const root = mkdtempSync(join(tmpdir(), 'measure-'));

    made.push(root);
    for (const page of ['_prova.html', 'en/_prova.html']) write(root, page, HTML);
    write(root, 'static/Prova-1.js', js);
    write(root, 'static/index-1.js', js);
    write(root, 'static/index-1.css', css);

    return root;
  }

  it('soma o gzip dos arquivos referenciados (cada um uma vez)', () => {
    const js = 'console.log(1);'.repeat(200);
    const css = '.a{color:red}'.repeat(200);
    const { results, problems } = measureBundle(dist(js, css));

    expect(results).toHaveLength(2);
    expect(results[0].js).toBe(gzipSync(js).length * 2);
    expect(results[0].css).toBe(gzipSync(css).length);
    expect(problems).toEqual([]);
  });

  it('falha quando o JS passa de 100 KB ou o CSS de 20 KB (dado quase incompressível)', () => {
    const big = noisy(30_000);
    const { problems } = measureBundle(dist(big, big));

    expect(problems.some((p) => p.includes('JS'))).toBe(true);
    expect(problems.some((p) => p.includes('CSS'))).toBe(true);
  });

  it('judge respeita os limites exatos (no limite passa; um byte acima falha)', () => {
    const at = { page: 'p', js: LIMITS.js, css: LIMITS.css };

    expect(judge([at])).toEqual([]);
    expect(judge([{ ...at, js: LIMITS.js + 1 }])).toHaveLength(1);
    expect(judge([{ ...at, css: LIMITS.css + 1 }])).toHaveLength(1);
  });

  it('sem _prova.html (build errado) lança', () => {
    const root = mkdtempSync(join(tmpdir(), 'measure-'));

    made.push(root);
    expect(() => measureBundle(root)).toThrow(/_prova\.html/);
  });

  it('as metas são as da spec: 100 KB de JS e 20 KB de CSS', () => {
    expect(LIMITS).toEqual({ js: 100_000, css: 20_000 });
  });
});

describe('--pages, --max-js e --max-css (spec 005, T5.2)', () => {
  it('parseArgs lê a lista de páginas e os limites em bytes; o padrão não muda', () => {
    expect(parseArgs([])).toEqual({
      dir: 'dist-prova',
      pages: ['_prova.html', 'en/_prova.html'],
      limits: LIMITS,
    });
    expect(
      parseArgs([
        'dist',
        '--pages',
        'projetos.html,en/projects.html',
        '--max-js',
        '110000',
        '--max-css',
        '20000',
      ]),
    ).toEqual({
      dir: 'dist',
      pages: ['projetos.html', 'en/projects.html'],
      limits: { js: 110_000, css: 20_000 },
    });
  });

  it('parseArgs recusa número inválido, valor faltando e flag desconhecida', () => {
    expect(() => parseArgs(['d', '--max-js', 'x'])).toThrow(/bytes/);
    expect(() => parseArgs(['d', '--max-js', '-5'])).toThrow(/bytes/);
    expect(() => parseArgs(['d', '--max-css'])).toThrow(/falta o valor/);
    expect(() => parseArgs(['d', '--foo', '1'])).toThrow(/desconhecido/);
  });

  it('mede a página pedida e julga com o limite pedido (passa no limite novo, reprova no antigo)', () => {
    const root = mkdtempSync(join(tmpdir(), 'measure-pages-'));
    const big = noisy(14_000);

    made.push(root);
    write(root, 'projetos.html', '<script type="module" src="/static/p.js"></script>');
    write(root, 'static/p.js', big);

    const size = gzipSync(big).length;
    const roomy = { limits: { js: size + 10, css: 20_000 }, pages: ['projetos.html'] };
    const tight = { limits: { js: size - 1, css: 20_000 }, pages: ['projetos.html'] };

    expect(measureBundle(root, roomy).problems).toEqual([]);
    expect(measureBundle(root, tight).problems.join(' ')).toContain('projetos.html: JS');
  });

  it('página pedida que não existe vira problema, não silêncio', () => {
    const root = mkdtempSync(join(tmpdir(), 'measure-miss-'));

    made.push(root);
    write(root, 'a.html', '<p>x</p>');
    expect(measureBundle(root, { pages: ['a.html', 'b.html'] }).problems.join(' ')).toContain(
      'b.html: página pedida não existe',
    );
  });
});

describe('--terminal (spec 009, T5.2, TD-011)', () => {
  const PAGE = `<link rel="modulepreload" href="/static/TerminalPage-1.js" />
<link rel="modulepreload" href="/static/Terminal-1.js" />
<link rel="modulepreload" href="/static/resume.content-1.js" />
<link rel="stylesheet" href="/static/Terminal-1.css" />
<script type="module" src="/static/index-1.js"></script>
<link rel="stylesheet" href="/static/index-1.css">`;

  function terminalDist(sizes: { js: string; css: string; launcher: string }) {
    const root = mkdtempSync(join(tmpdir(), 'measure-term-'));

    made.push(root);
    write(root, 'terminal.html', PAGE);
    write(root, 'static/TerminalPage-1.js', sizes.js);
    write(root, 'static/Terminal-1.js', sizes.js);
    write(root, 'static/resume.content-1.js', noisy(30_000));
    write(root, 'static/index-1.js', noisy(30_000));
    write(root, 'static/Terminal-1.css', sizes.css);
    write(root, 'static/index-1.css', noisy(30_000));
    write(root, 'static/NotFoundTerminal-1.js', sizes.launcher);

    return root;
  }

  it('os limites são os da spec: 10 KB de JS, 3 KB de CSS, 1 KB do lançador', () => {
    expect(TERMINAL_LIMITS).toEqual({ js: 10_000, css: 3_000, launcher: 1_000 });
  });

  it('dentro dos limites passa; conta só TerminalPage, Terminal, o CSS do terminal e o lançador', () => {
    const small = 'a.b(1);'.repeat(50);
    const { result, problems } = measureTerminal(
      terminalDist({ js: small, css: '.a{x:1}', launcher: small }),
    );

    expect(problems).toEqual([]);
    expect(result.files.js).toEqual(['/static/TerminalPage-1.js', '/static/Terminal-1.js']);
    expect(result.js).toBe(gzipSync(small).length * 2);
    expect(result.files.css).toEqual(['/static/Terminal-1.css']);
    expect(result.launcher).toBe(gzipSync(small).length);
  });

  it('JS, CSS ou lançador acima do limite reprova, cada um com a sua mensagem', () => {
    const big = noisy(30_000);
    const { problems } = measureTerminal(terminalDist({ js: big, css: big, launcher: big }));

    expect(problems.join(' ')).toMatch(/terminal: JS/);
    expect(problems.join(' ')).toMatch(/terminal: CSS/);
    expect(problems.join(' ')).toMatch(/lançador/);
  });

  it('no limite exato passa e um byte acima falha (limites passados à função)', () => {
    const body = noisy(2_000);
    const size = gzipSync(body).length;
    const root = terminalDist({ js: 'x', css: 'x', launcher: body });
    const at = { js: 10_000, css: 3_000, launcher: size };

    expect(measureTerminal(root, at).problems).toEqual([]);
    expect(measureTerminal(root, { ...at, launcher: size - 1 }).problems.join(' ')).toMatch(
      /lançador/,
    );
  });

  it('chunk, CSS ou lançador ausente vira problema, não silêncio', () => {
    const root = mkdtempSync(join(tmpdir(), 'measure-term-empty-'));

    made.push(root);
    expect(measureTerminal(root).problems).toHaveLength(3);
  });

  it('parseArgs aceita --terminal sozinho ou junto de outras flags', () => {
    expect(parseArgs(['d', '--terminal']).terminal).toBe(true);
    expect(parseArgs(['d', '--terminal', '--max-js', '5']).limits.js).toBe(5);
    expect(parseArgs(['d', '--max-js', '5', '--terminal']).terminal).toBe(true);
    expect(parseArgs(['d']).terminal).toBeUndefined();
  });

  it('detecta import de terminal.css em main.tsx; o main.tsx real não importa', () => {
    expect(mainImportsTerminalCss("import './styles/terminal.css';")).toBe(true);
    expect(mainImportsTerminalCss("import './styles/shell.css';")).toBe(false);
    expect(mainImportsTerminalCss(readFileSync('src/main.tsx', 'utf8'))).toBe(false);
  });
});

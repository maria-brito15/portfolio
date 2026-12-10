// T4.2: `checkDist.mjs` confere o dist real. Aqui, contra pastas montadas à mão.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkDist, EMAILJS_ORIGIN, fileForPath, FIXTURE_MARK, provaValues } from './checkDist.mjs';
import { FIXTURE_MARK as FIXTURE_SOURCE_MARK } from './fixtures/shelves500';

const BASE = 'https://exemplo.test';
const page = (
  opts: { h1?: number; main?: number; bare?: boolean; alt?: string[]; root?: boolean } = {},
) => {
  const { h1 = 1, main = 1, bare = false, alt = [], root = true } = opts;

  return [
    `<html lang="pt-BR"${bare ? ' data-shell="bare"' : ''}><head>`,
    ...alt.map((href) => `<link rel="alternate" hreflang="en" href="${BASE}${href}" />`),
    '</head><body>',
    root
      ? `<div id="root"><div>x</div>${'<main>'.repeat(main)}${'<h1>t</h1>'.repeat(h1)}${'</main>'.repeat(main)}</div>`
      : '<div id="root"></div>',
    '</body></html>',
  ].join('');
};

const ESSENTIAL: Record<string, string> = {
  'index.html': page({ alt: ['/en'] }),
  'en.html': page({ alt: ['/'] }),
  '404.html': page(),
  'en/404.html': page(),
  'terminal.html': page({ bare: true }),
  'en/terminal.html': page({ bare: true }),
  'projetos.html': page(),
  'en/projects.html': page(),
};

const made: string[] = [];

function dist(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'checkdist-'));

  made.push(root);
  for (const [file, html] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), html);
  }

  return root;
}

afterAll(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

describe('checkDist', () => {
  it('um dist completo não tem problema', () => {
    expect(checkDist(dist(ESSENTIAL))).toEqual([]);
  });

  it('o detalhe de projeto tem par nos dois idiomas', () => {
    const ok = dist({
      ...ESSENTIAL,
      'projetos/a.html': page({ alt: ['/en/projects/a'] }),
      'en/projects/a.html': page({ alt: ['/projetos/a'] }),
    });
    const lonely = dist({ ...ESSENTIAL, 'projetos/b.html': page() });

    expect(checkDist(ok)).toEqual([]);
    expect(checkDist(lonely).join(' | ')).toContain('en/projects/b.html: falta o par');
  });

  it('acusa página sem <h1>, com dois <h1> ou sem <main>', () => {
    const problems = checkDist(
      dist({
        ...ESSENTIAL,
        'a.html': page({ h1: 0 }),
        'b.html': page({ h1: 2 }),
        'c.html': page({ main: 0 }),
      }),
    );

    expect(problems).toContain('a.html: 0 <h1> (esperado 1)');
    expect(problems).toContain('b.html: 2 <h1> (esperado 1)');
    expect(problems).toContain('c.html: 0 <main> (esperado 1)');
  });

  it('acusa arquivo essencial ausente e #root vazio', () => {
    const rest = Object.fromEntries(
      Object.entries(ESSENTIAL).filter(([file]) => file !== 'en/404.html'),
    );
    const problems = checkDist(dist({ ...rest, 'd.html': page({ root: false }) }));

    expect(problems).toContain('en/404.html: não foi gerado');
    expect(problems.some((p) => p.startsWith('d.html: #root vazio'))).toBe(true);
  });

  it('acusa hreflang que aponta para arquivo inexistente', () => {
    const problems = checkDist(dist({ ...ESSENTIAL, 'e.html': page({ alt: ['/en/nao-existe'] }) }));

    expect(problems).toContain('e.html: hreflang en aponta para /en/nao-existe, que não existe');
  });

  it('data-shell="bare" só no terminal', () => {
    const problems = checkDist(
      dist({ ...ESSENTIAL, 'f.html': page({ bare: true }), 'terminal.html': page() }),
    );

    expect(problems.some((p) => p.startsWith('f.html: data-shell="bare" presente'))).toBe(true);
    expect(problems.some((p) => p.startsWith('terminal.html: data-shell="bare" ausente'))).toBe(
      true,
    );
  });

  it('acusa .vite/ que sobrou e pasta inexistente', () => {
    const root = dist(ESSENTIAL);

    mkdirSync(join(root, '.vite'));
    expect(checkDist(root)).toContain('dist/.vite: sobrou do build');
    expect(checkDist(join(root, 'nao-existe'))[0]).toMatch(/pasta inexistente/);
  });

  it('acusa trecho adiado pelo React (template B:, bloco escondido, script inline)', () => {
    const deferred = `${page()}<template id="B:0"></template><div hidden id="S:0"></div><script>$RC("B:0","S:0")</script>`;
    const problems = checkDist(dist({ ...ESSENTIAL, 'g.html': deferred }));

    expect(problems.some((p) => p.startsWith('g.html: trecho adiado pelo React'))).toBe(true);
  });

  it('acusa <h1> fora do <main>', () => {
    const outside =
      '<html><body><div id="root"><h1>t</h1><main><p>x</p></main></div></body></html>';
    const problems = checkDist(dist({ ...ESSENTIAL, 'h.html': outside }));

    expect(problems).toContain('h.html: o <h1> não está dentro do <main>');
  });

  it('o dist publicado não pode ter a página de prova (arquivo, sitemap nem texto)', () => {
    const problems = checkDist(
      dist({
        ...ESSENTIAL,
        '_prova.html': page(),
        'sitemap.xml': '<loc>https://x.test/_prova</loc>',
      }),
    );

    expect(problems).toContain('_prova.html: a página de prova não pode estar no dist publicado');
    expect(problems).toContain('sitemap.xml: cita /_prova no dist publicado');
  });

  it('o dist-prova precisa dela nos dois idiomas', () => {
    const root = mkdtempSync(join(tmpdir(), 'checkdist-'));
    const prova = join(root, 'dist-prova');

    made.push(root);
    for (const [file, html] of Object.entries({ ...ESSENTIAL, '_prova.html': page() })) {
      mkdirSync(dirname(join(prova, file)), { recursive: true });
      writeFileSync(join(prova, file), html);
    }

    expect(checkDist(prova)).toEqual(['en/_prova.html: não foi gerado (build de prova)']);
  });

  it('fileForPath é o mesmo mapa do plugin', () => {
    expect(fileForPath('/')).toBe('index.html');
    expect(fileForPath('/en')).toBe('en.html');
    expect(fileForPath('/en/about')).toBe('en/about.html');
  });
});

describe('checkDist: valores do .env.prova (T1.5)', () => {
  const envFile = (text: string) => {
    const root = mkdtempSync(join(tmpdir(), 'envprova-'));

    made.push(root);
    writeFileSync(join(root, '.env.prova'), text);

    return join(root, '.env.prova');
  };
  const ENV = [
    '# comentario',
    'VITE_EMAILJS_SERVICE_ID=prova-service-id' + String.fromCharCode(13),
    'VITE_X=prova-x',
  ].join(String.fromCharCode(10));

  it('lê só as linhas NOME=valor (sem comentário, aceita CRLF)', () => {
    expect(provaValues(envFile(ENV))).toEqual([
      ['VITE_EMAILJS_SERVICE_ID', 'prova-service-id'],
      ['VITE_X', 'prova-x'],
    ]);
    expect(provaValues('/nao/existe/.env.prova')).toEqual([]);
  });

  it('o .env.prova real é lido e seus valores têm prefixo prova-', () => {
    const values = provaValues();

    expect(values).toHaveLength(3);
    for (const [, value] of values) expect(value).toMatch(/^prova-/);
  });

  it('reprova valor de prova em qualquer arquivo do dist publicado', () => {
    const bad = dist({ ...ESSENTIAL, 'static/index-a.js': 'x="prova-service-id";' });
    const problems = checkDist(bad, envFile(ENV));

    expect(problems).toEqual([
      'static/index-a.js: valor de prova (VITE_EMAILJS_SERVICE_ID) no dist publicado',
    ]);
  });

  it('um dist sem valor de prova passa; o dist-prova pode tê-los', () => {
    expect(checkDist(dist(ESSENTIAL), envFile(ENV))).toEqual([]);
  });
});

describe('checkDist: texto-marca da fixture de 500 (008, T6.1)', () => {
  it('o texto-marca é o da fixture', () => {
    expect(FIXTURE_MARK).toBe(FIXTURE_SOURCE_MARK);
  });

  it('dist publicado sem o texto-marca passa', () => {
    expect(checkDist(dist(ESSENTIAL))).toEqual([]);
  });

  it('reprova o texto-marca plantado no HTML e no JS do dist publicado', () => {
    const html = page().replace('<div>x</div>', `<div>${FIXTURE_MARK} 0001</div>`);
    const problems = checkDist(
      dist({
        ...ESSENTIAL,
        'pessoal/filmes.html': html,
        'static/Films-a.js': `var t="${FIXTURE_MARK}";`,
      }),
    );

    expect(problems).toContain(
      `pessoal/filmes.html: texto-marca da fixture (${FIXTURE_MARK}) no dist publicado`,
    );
    expect(problems).toContain(
      `static/Films-a.js: texto-marca da fixture (${FIXTURE_MARK}) no dist publicado`,
    );
  });

  it('o dist-prova pode contê-lo', () => {
    const root = mkdtempSync(join(tmpdir(), 'checkdist-'));
    const prova = join(root, 'dist-prova');

    made.push(root);
    for (const [file, html] of Object.entries({
      ...ESSENTIAL,
      '_prova.html': page(),
      'en/_prova.html': page(),
      'pessoal/filmes.html': page().replace('<div>x</div>', `<div>${FIXTURE_MARK}</div>`),
    })) {
      mkdirSync(dirname(join(prova, file)), { recursive: true });
      writeFileSync(join(prova, file), html);
    }

    expect(checkDist(prova)).toEqual([]);
  });
});

describe('checkDist: SDK do EmailJS em chunk próprio e nenhum segredo (007, T5.1)', () => {
  const sdk = `fetch("${EMAILJS_ORIGIN}/api/v1.0/email/send")`;
  const contact = (preload: string) =>
    page().replace('</head>', `<link rel="modulepreload" href="${preload}" /></head>`);

  it('o SDK num chunk que o contato não pré-carrega passa', () => {
    const root = dist({
      ...ESSENTIAL,
      'contato.html': contact('/static/Contact-1.js'),
      'static/Contact-1.js': 'export default 1',
      'static/index-sdk.js': sdk,
    });

    expect(checkDist(root)).toEqual([]);
  });

  it('acusa o SDK no chunk que o contato pré-carrega', () => {
    const root = dist({
      ...ESSENTIAL,
      'contato.html': contact('/static/Contact-1.js'),
      'static/Contact-1.js': sdk,
    });

    expect(checkDist(root)).toEqual([
      'contato.html: /static/Contact-1.js traz o SDK do EmailJS (deveria ser chunk próprio)',
    ]);
  });

  it('acusa formato de segredo em qualquer arquivo', () => {
    const root = dist({
      ...ESSENTIAL,
      'static/app.js': `const k = "AIza${'x'.repeat(35)}";`,
    });

    expect(checkDist(root)).toEqual(['static/app.js: parece conter chave do Google (AIza…)']);
  });
});

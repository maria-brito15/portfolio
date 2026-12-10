// Confere o `dist` real depois do `vite build` (spec 002, T4.2, FR-028): todo HTML tem `<main>` e
// um só `<h1>`; os arquivos essenciais existem (home e 404 nos dois idiomas, terminal); todo
// `hreflang` aponta para um arquivo que existe; `data-shell="bare"` só no terminal; nada sobrou de
// `.vite/` nem de `.prerender/`. Uso: `node scripts/checkDist.mjs dist` (sai 0 sem problema).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REQUIRED = [
  'index.html',
  'en.html',
  '404.html',
  'en/404.html',
  'terminal.html',
  'en/terminal.html',
  'projetos.html',
  'en/projects.html',
];
const BARE_FILES = new Set(['terminal.html', 'en/terminal.html']);

function htmlFiles(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);

    if (statSync(full).isDirectory())
      return name === 'static' || name === 'assets' ? [] : htmlFiles(full, base);

    return name.endsWith('.html') ? [relative(base, full).split(sep).join('/')] : [];
  });
}

// Mesmo mapa de scripts/prerender.ts (`/` → index.html, `/en` → en.html, `/en/about` → en/about.html).
export function fileForPath(path) {
  const clean = path.replace(/\/+$/, '');

  return clean === '' ? 'index.html' : `${clean.slice(1)}.html`;
}

// Valores do `.env.prova` (falsos, só do build de prova): nunca podem aparecer no `dist` publicado.
const ENV_PROVA = join(dirname(fileURLToPath(import.meta.url)), '..', '.env.prova');

export function provaValues(file = ENV_PROVA) {
  if (!existsSync(file)) return [];

  return readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .flatMap((line) => {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/.exec(line);

      return m && !line.trimStart().startsWith('#') ? [[m[1], m[2]]] : [];
    });
}

// Texto-marca da fixture de 500 filmes e livros (008, T6.1): só `dist-prova/` pode contê-lo.
// Igual a `FIXTURE_MARK` de scripts/fixtures/shelves500.ts (checkDist.test.ts confere).
export const FIXTURE_MARK = 'FIXTURE-500';

export const EMAILJS_ORIGIN = 'https://api.emailjs.com';

// Formatos de segredo que nunca podem ir para o navegador (chave do Google/Gemini, chave secreta no
// formato sk-, chave privada PEM, Private Key do EmailJS pelo nome da variável).
export const SECRET_PATTERNS = [
  ['chave do Google (AIza…)', /AIza[0-9A-Za-z_-]{35}/],
  ['chave secreta sk-…', /\bsk-[A-Za-z0-9_-]{20,}/],
  ['chave privada PEM', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Private Key do EmailJS', /EMAILJS_PRIVATE_KEY/],
];

function allFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);

    return statSync(full).isDirectory() ? allFiles(full) : [full];
  });
}

export function checkDist(dist, envProva = ENV_PROVA) {
  const problems = [];

  if (!existsSync(dist)) return [`${dist}: pasta inexistente`];

  const files = htmlFiles(dist);

  // A página de prova só existe em `dist-prova/` (T5.1): o publicado nunca a contém.
  const prova = basename(resolve(dist)) === 'dist-prova';
  const proval = files.filter((f) => f.includes('_prova'));

  if (prova) {
    for (const needed of ['_prova.html', 'en/_prova.html'])
      if (!files.includes(needed)) problems.push(`${needed}: não foi gerado (build de prova)`);
  } else {
    for (const f of proval)
      problems.push(`${f}: a página de prova não pode estar no dist publicado`);
    for (const f of ['sitemap.xml', ...files]) {
      const p = join(dist, f);

      if (existsSync(p) && /_prova/.test(readFileSync(p, 'utf8')))
        problems.push(`${f}: cita /_prova no dist publicado`);
    }
  }

  // Os valores do `.env.prova` só valem no build de prova (T1.5): o publicado nunca os contém.
  if (!prova) {
    const values = provaValues(envProva);

    for (const file of allFiles(dist)) {
      const text = readFileSync(file, 'latin1');

      for (const [name, value] of values)
        if (text.includes(value))
          problems.push(
            `${relative(dist, file).split(sep).join('/')}: valor de prova (${name}) no dist publicado`,
          );
    }
  }

  // Spec 007, T5.1 (TD-002): o SDK do EmailJS fica num chunk próprio. Nem o script de entrada nem o
  // que a home e o contato pré-carregam podem contê-lo (ele baixa só no primeiro foco ou envio).
  for (const page of ['index.html', 'contato.html', 'en/contact.html']) {
    if (!files.includes(page)) continue;
    const html = readFileSync(join(dist, page), 'utf8');
    const chunks = [
      ...html.matchAll(/<script type="module"[^>]*\ssrc="([^"]+)"/g),
      ...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g),
    ].map((m) => m[1]);

    for (const chunk of chunks) {
      const file = join(dist, chunk.replace(/^\//, ''));

      if (existsSync(file) && readFileSync(file, 'utf8').includes(EMAILJS_ORIGIN))
        problems.push(`${page}: ${chunk} traz o SDK do EmailJS (deveria ser chunk próprio)`);
    }
  }

  // Nenhum segredo em nenhum arquivo do dist (FR-012, NFR-002), nos dois builds.
  for (const file of allFiles(dist)) {
    const text = readFileSync(file, 'latin1');

    for (const [name, pattern] of SECRET_PATTERNS)
      if (pattern.test(text))
        problems.push(`${relative(dist, file).split(sep).join('/')}: parece conter ${name}`);
  }

  // A fixture de medição nunca vai para o publicado (008, T6.1, TD-014).
  if (!prova) {
    for (const file of allFiles(dist))
      if (readFileSync(file, 'latin1').includes(FIXTURE_MARK))
        problems.push(
          `${relative(dist, file).split(sep).join('/')}: texto-marca da fixture (${FIXTURE_MARK}) no dist publicado`,
        );
  }

  for (const required of REQUIRED)
    if (!files.includes(required)) problems.push(`${required}: não foi gerado`);
  // Detalhe de projeto (spec 005): cada `projetos/<id>.html` tem o par `en/projects/<id>.html`.
  const detail = (folder) =>
    files.filter((f) => f.startsWith(`${folder}/`)).map((f) => f.slice(folder.length + 1));
  const ptDetail = detail('projetos');
  const enDetail = detail('en/projects');

  for (const name of ptDetail)
    if (!enDetail.includes(name))
      problems.push(`en/projects/${name}: falta o par de projetos/${name}`);
  for (const name of enDetail)
    if (!ptDetail.includes(name))
      problems.push(`projetos/${name}: falta o par de en/projects/${name}`);
  // Spec 007, T3.1: as páginas que viraram seções do currículo não são geradas; cada destino dos 301
  // do netlify.toml tem o id no HTML do currículo.
  for (const gone of ['sobre.html', 'habilidades.html', 'experiencias.html', 'en/about.html'])
    if (files.includes(gone))
      problems.push(`${gone}: a página saiu (spec 007, T3.1) e não pode ser gerada`);
  for (const gone of ['en/skills.html', 'en/experience.html'])
    if (files.includes(gone))
      problems.push(`${gone}: a página saiu (spec 007, T3.1) e não pode ser gerada`);
  for (const resume of ['curriculo.html', 'en/resume.html']) {
    if (!files.includes(resume)) continue;
    const html = readFileSync(join(dist, resume), 'utf8');

    for (const id of ['sobre', 'experiencias', 'competencias'])
      if (!html.includes(`id="${id}"`))
        problems.push(`${resume}: falta o id "${id}" (destino de 301)`);
  }
  for (const leftover of ['.vite']) {
    if (existsSync(join(dist, leftover))) problems.push(`dist/${leftover}: sobrou do build`);
  }

  for (const file of files) {
    const html = readFileSync(join(dist, file), 'utf8');
    const h1 = [...html.matchAll(/<h1[ >]/g)].length;
    const main = [...html.matchAll(/<main[ >]/g)].length;

    if (main !== 1) problems.push(`${file}: ${main} <main> (esperado 1)`);
    if (h1 !== 1) problems.push(`${file}: ${h1} <h1> (esperado 1)`);

    const bare = /<html[^>]*data-shell="bare"/.test(html);

    if (bare !== BARE_FILES.has(file))
      problems.push(`${file}: data-shell="bare" ${bare ? 'presente' : 'ausente'} fora do esperado`);

    for (const m of html.matchAll(
      /<link rel="alternate" hreflang="([^"]+)" href="https?:\/\/[^/]+(\/[^"]*)"/g,
    )) {
      if (!existsSync(join(dist, fileForPath(m[2]))))
        problems.push(`${file}: hreflang ${m[1]} aponta para ${m[2]}, que não existe`);
    }

    if (/<template id="B:|id="S:\d+"|\$R[CSX]\(|<!--\$\?-->/.test(html))
      problems.push(
        `${file}: trecho adiado pelo React (conteúdo fora do lugar, some sem JavaScript)`,
      );
    if (!/<main[^>]*>[\s\S]*<h1[ >][\s\S]*<\/main>/.test(html))
      problems.push(`${file}: o <h1> não está dentro do <main>`);

    if (!/<div id="root"><(?!\/div>)/.test(html))
      problems.push(`${file}: #root vazio (sem pré-render)`);
  }

  return problems;
}

const isMain = Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain && process.argv[2]) {
  const problems = checkDist(process.argv[2]);

  for (const p of problems) console.error(`checkDist: ${p}`);
  console.log(
    problems.length
      ? `checkDist: ${problems.length} problema(s)`
      : `checkDist: OK (${htmlFiles(process.argv[2]).length} páginas)`,
  );
  process.exit(problems.length ? 1 : 0);
}

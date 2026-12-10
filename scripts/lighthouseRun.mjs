// Lighthouse (perfil celular) sobre a `/_prova` do `dist-prova` (spec 002, T5.3, TD-019): 3 execuções,
// mediana. Metas: LCP ≤ 2,5 s, CLS ≤ 0,1 (também com a faixa de idioma visível: navegador em inglês
// numa página em português), acessibilidade e boas práticas ≥ 95. Usa o Chrome instalado via
// `chrome-launcher` (CHROME_PATH para apontar outro); se não achar o Chrome, avisa e sai com 2.
// Uso: `node scripts/lighthouseRun.mjs` (depois de `npm run build:prova`).
import { pathToFileURL } from 'node:url';

export const GOALS = { lcp: 2500, cls: 0.1, accessibility: 0.95, bestPractices: 0.95 };
// SEO (spec 005, T5.3): medido e mostrado; só reprova com `--seo` (as metas da 002 não tinham SEO).
export const SEO_GOAL = 0.95;
const RUNS = 3;
// Spec 007, T5.4: currículo, acadêmico e contato nos dois idiomas entram na medição padrão, com SEO
// cobrado (meta ≥ 95). `/agora` e `/setup` são rascunho e ficam de fora.
export const DOC_PAGES = [
  '/curriculo',
  '/en/resume',
  '/academico',
  '/en/academics',
  '/contato',
  '/en/contact',
];
const PORT = 5196;

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Extrai as 4 medidas de um relatório (`lhr`) do Lighthouse. */
export function pick(lhr) {
  return {
    lcp: lhr.audits['largest-contentful-paint'].numericValue,
    cls: lhr.audits['cumulative-layout-shift'].numericValue,
    accessibility: lhr.categories.accessibility.score,
    bestPractices: lhr.categories['best-practices'].score,
    seo: lhr.categories.seo?.score ?? null,
  };
}

/** Compara a mediana das execuções com as metas; devolve os problemas (lista vazia = passou). */
export function judge(runs, goals = GOALS) {
  const m = {
    lcp: median(runs.map((r) => r.lcp)),
    cls: median(runs.map((r) => r.cls)),
    accessibility: median(runs.map((r) => r.accessibility)),
    bestPractices: median(runs.map((r) => r.bestPractices)),
  };
  const problems = [];

  if (m.lcp > goals.lcp) problems.push(`LCP ${Math.round(m.lcp)} ms > ${goals.lcp} ms`);
  if (m.cls > goals.cls) problems.push(`CLS ${m.cls.toFixed(3)} > ${goals.cls}`);
  if (m.accessibility < goals.accessibility)
    problems.push(`acessibilidade ${m.accessibility} < ${goals.accessibility}`);
  if (m.bestPractices < goals.bestPractices)
    problems.push(`boas práticas ${m.bestPractices} < ${goals.bestPractices}`);

  return { median: m, problems };
}

async function measure(url, { lang }) {
  const [{ default: lighthouse }, chromeLauncher] = await Promise.all([
    import('lighthouse'),
    import('chrome-launcher'),
  ]);
  // `--lang` sozinho não muda `navigator.languages` no Chrome sem tela: sem `--accept-lang` o caso
  // "pt (sem faixa)" media, na verdade, com a faixa de idioma (achado na spec 005, T5.3).
  const flags = [
    '--headless=new',
    '--no-sandbox',
    ...(lang ? [`--lang=${lang}`, `--accept-lang=${lang}`] : []),
  ];
  let chrome;

  try {
    chrome = await chromeLauncher.launch({
      chromeFlags: flags,
      chromePath: process.env.CHROME_PATH || undefined,
    });
  } catch (error) {
    console.error(`lighthouseRun: não achei o Chrome (${error.message}). Defina CHROME_PATH.`);
    process.exit(2);
  }

  try {
    const result = await lighthouse(url, {
      port: chrome.port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['accessibility', 'best-practices', 'performance', 'seo'],
      locale: lang === 'en-US' ? 'en' : 'pt-BR',
    });

    return { lhr: result.lhr, version: result.lhr.lighthouseVersion };
  } finally {
    await chrome.kill();
  }
}

const isMain = Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  const { serve } = await import('./serveDist.mjs');
  const server = serve('dist-prova', PORT);
  // URL por argumento (spec 005, T5.2 / spec 006, T5.4): `node scripts/lighthouseRun.mjs /estudos-de-caso/x`
  // mede só esse caminho do `dist-prova` (pt-BR; um caminho `/en/...` mede em en-US).
  const paths = process.argv.slice(2).filter((a) => a.startsWith('/'));
  const cases = paths.length
    ? paths.map((p) => ({
        name: p,
        url: `http://localhost:${PORT}${p}`,
        lang: p.startsWith('/en/') ? 'en-US' : 'pt-BR',
      }))
    : [
        { name: 'pt (sem faixa)', url: `http://localhost:${PORT}/_prova`, lang: 'pt-BR' },
        { name: 'en', url: `http://localhost:${PORT}/en/_prova`, lang: 'en-US' },
        // navegador em inglês numa página em português: a faixa de idioma aparece
        { name: 'pt com a faixa visível', url: `http://localhost:${PORT}/_prova`, lang: 'en-US' },
        ...DOC_PAGES.map((p) => ({
          name: p,
          url: `http://localhost:${PORT}${p}`,
          lang: p.startsWith('/en/') ? 'en-US' : 'pt-BR',
          seo: true,
        })),
      ];
  let failed = false;
  let version = '?';

  for (const c of cases) {
    const runs = [];

    for (let i = 0; i < RUNS; i++) {
      const { lhr, version: v } = await measure(c.url, c);

      version = v;
      runs.push(pick(lhr));
    }

    const { median: m, problems } = judge(runs);
    const seo = median(runs.map((r) => r.seo ?? 0));

    if ((c.seo || process.argv.includes('--seo')) && seo < SEO_GOAL)
      problems.push(`SEO ${seo} < ${SEO_GOAL}`);

    console.log(
      `lighthouseRun: ${c.name}: LCP ${Math.round(m.lcp)} ms, CLS ${m.cls.toFixed(3)}, acessibilidade ${m.accessibility}, boas práticas ${m.bestPractices}, SEO ${seo} (mediana de ${RUNS})`,
    );
    for (const p of problems) console.error(`lighthouseRun: ${c.name}: ${p}`);
    if (problems.length) failed = true;
  }

  server.close();
  console.log(`lighthouseRun: Lighthouse ${version}; ${failed ? 'FALHOU' : 'OK'}`);
  process.exit(failed ? 1 : 0);
}

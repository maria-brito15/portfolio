// INP em laboratório (spec 002, T5.3, TD-019): abre a `/_prova` do `dist-prova` no Chrome com a CPU 4×
// mais lenta e celular, faz as interações da página (menu, tema, botões, teclado) e lê o pior tempo de
// evento do `PerformanceObserver` (type `event`). Meta: ≤ 200 ms. É aproximação de laboratório do INP
// de campo. Uso: `node scripts/inpRun.mjs` (depois de `npm run build:prova`).
// Spec 005, T5.2: o roteiro do catálogo (`/projetos` e `/en/projects`: abrir, alternar 3 chips de
// filtro, limpar) entra junto; `--only catalogo` ou `--only prova` mede um roteiro só. Spec 007, T5.4:
// `--only doc` mede currículo, acadêmico e contato. Spec 008, T6.3: `--only estante` mede as prateleiras.
import { pathToFileURL } from 'node:url';

export const INP_GOAL_MS = 200;
const RUNS = 3;

/** Mediana das execuções (a máquina de laboratório oscila muito de uma execução para outra). */
export function medianOf(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Pior duração entre as interações (o INP de laboratório); sem eventos = 0. */
export function worstInteraction(durations) {
  return durations.length ? Math.max(...durations) : 0;
}

const isMain = Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  const { chromium } = await import('@playwright/test');
  const { serve } = await import('./serveDist.mjs');
  const PORT = 5195;
  const server = serve('dist-prova', PORT);
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = [];

  const only = process.argv.includes('--only')
    ? process.argv[process.argv.indexOf('--only') + 1]
    : undefined;
  const scenarios = [
    ['pt', '/_prova', 'prova'],
    ['en', '/en/_prova', 'prova'],
    ['catálogo pt', '/projetos', 'catalogo'],
    ['catálogo en', '/en/projects', 'catalogo'],
    // spec 009, T5.2 (R-T5.2-3): digitar e rodar comandos no terminal
    ['terminal pt', '/terminal', 'terminal'],
    ['terminal en', '/en/terminal', 'terminal'],
    // spec 007, T5.4: currículo (Mostrar mais, tema), acadêmico (tema, menu) e contato (digitar)
    ['currículo pt', '/curriculo', 'doc'],
    ['currículo en', '/en/resume', 'doc'],
    ['acadêmico pt', '/academico', 'doc'],
    ['acadêmico en', '/en/academics', 'doc'],
    ['contato pt', '/contato', 'doc'],
    ['contato en', '/en/contact', 'doc'],
    // spec 008, T6.3: prateleira com 500 itens (fixture do dist-prova), abrir e fechar um <details>
    ['filmes pt', '/pessoal/filmes', 'estante'],
    ['livros pt', '/pessoal/livros', 'estante'],
    ['films en', '/en/personal/films', 'estante'],
    ['books en', '/en/personal/books', 'estante'],
  ].filter(([, , kind]) => !only || kind === only);

  for (const [name, path, kind] of scenarios) {
    const runs = [];

    for (let run = 0; run < RUNS; run++) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);

      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await page.addInitScript(() => {
        globalThis.__inp = [];
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) if (e.interactionId) globalThis.__inp.push(e.duration);
        }).observe({ type: 'event', durationThreshold: 16, buffered: true });
      });
      await page.goto(`http://localhost:${PORT}${path}`);
      if (kind !== 'terminal')
        await page.waitForSelector('.theme-btn[aria-pressed]', { state: 'attached' });
      if (kind === 'terminal') {
        const field = page.getByRole('textbox').first();

        await field.waitFor();
        for (const command of path.startsWith('/en')
          ? ['help', 'projects', 'xyz']
          : ['ajuda', 'projetos', 'xyz']) {
          await field.fill(command);
          await field.press('Enter');
        }
        await page.waitForTimeout(500);

        const durations = await page.evaluate(() => globalThis.__inp);

        runs.push({ inp: worstInteraction(durations), count: durations.length });
        await context.close();
        continue;
      }
      if (kind === 'estante') {
        const summary = page.locator('details > summary').first();

        await summary.waitFor();
        // fecha e reabre o ano aberto, depois abre e fecha o seguinte (o mais pesado: muitos itens)
        await summary.tap();
        await summary.tap();
        await page.locator('details > summary').nth(1).tap();
        await page.locator('details > summary').nth(1).tap();
        await page.waitForTimeout(500);

        const durations = await page.evaluate(() => globalThis.__inp);

        runs.push({ inp: worstInteraction(durations), count: durations.length });
        await context.close();
        continue;
      }
      if (kind === 'doc') {
        // menu e tema da casca; depois o controle da página, se houver
        await page.tap('.menu-button');
        await page.waitForSelector('.menu-panel[data-open]');
        await page.tap('.theme-btn');
        await page.keyboard.press('Escape');

        const more = page.locator('.expandable[data-ready] .expandable-more').first();

        if (await more.count()) {
          await more.tap();
          await more.tap();
        }

        const field = page.locator('.contact-form-wrap[data-ready] #contact-name');

        if (await field.count()) {
          await field.tap();
          await page.keyboard.type('Pessoa de Teste', { delay: 30 });
        }
        await page.waitForTimeout(500);

        const durations = await page.evaluate(() => globalThis.__inp);

        runs.push({ inp: worstInteraction(durations), count: durations.length });
        await context.close();
        continue;
      }
      if (kind === 'catalogo') {
        // roteiro de filtros (005, T5.2): 3 chips de grupos diferentes quando houver, depois limpar
        const chips = page.locator('.cfilters__chip');

        await chips.first().waitFor();
        for (const index of [0, 1, (await chips.count()) - 1]) await chips.nth(index).tap();
        // a combinação pode zerar a lista: o "Limpar filtros" aparece nos dois casos
        await page.locator('.cfilters__clear').first().tap();
        await page.waitForTimeout(500);

        const durations = await page.evaluate(() => globalThis.__inp);

        runs.push({ inp: worstInteraction(durations), count: durations.length });
        await context.close();
        continue;
      }
      await page.tap('.menu-button');
      await page.waitForSelector('.menu-panel[data-open]');
      await page.tap('.theme-btn');
      await page.keyboard.press('Escape');
      await page.tap('.prova-actions .btn');
      await page.tap('.prova-actions .btn-o');
      await page.tap('.menu-button');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);

      const durations = await page.evaluate(() => globalThis.__inp);

      runs.push({ inp: worstInteraction(durations), count: durations.length });
      await context.close();
    }
    results.push({
      name,
      inp: medianOf(runs.map((r) => r.inp)),
      count: Math.min(...runs.map((r) => r.count)),
      all: runs.map((r) => Math.round(r.inp)),
    });
  }

  await browser.close();
  server.close();

  let failed = false;

  for (const r of results) {
    console.log(
      `inpRun: ${r.name}: INP (lab, CPU 4×) mediana ${Math.round(r.inp)} ms de ${RUNS} execuções (${r.all.join(', ')}), ≥ ${r.count} interações`,
    );
    if (r.count === 0) {
      console.error(`inpRun: ${r.name}: nenhuma interação registrada (medida inválida)`);
      failed = true;
    }
    if (r.inp > INP_GOAL_MS) {
      console.error(`inpRun: ${r.name}: ${Math.round(r.inp)} ms > ${INP_GOAL_MS} ms`);
      failed = true;
    }
  }
  console.log(`inpRun: ${failed ? 'FALHOU' : 'OK'} (meta ${INP_GOAL_MS} ms)`);
  process.exit(failed ? 1 : 0);
}

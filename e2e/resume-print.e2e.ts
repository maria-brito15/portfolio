// Spec 007, T5.3 (V-11): o currículo impresso, sobre o `dist-prova`. Com `emulateMedia('print')`: a
// casca e os controles somem, preto sobre branco (também com o site no tema escuro), itens com
// `break-inside: avoid` e o endereço depois de cada link externo. Gera o PDF (PT e EN) em
// `e2e/shots/` (ignorado pelo git), confere as páginas e, com `pdftotext` instalado, o texto das seis
// seções e dos endereços. A leitura do PDF em si fica registrada no evidence.md. Projeto `shell`.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const LANGS = [
  {
    lang: 'pt',
    path: '/curriculo',
    locale: 'pt-BR',
    sections: [
      'Sobre mim',
      'Projetos em destaque',
      'Experiências',
      'Competências técnicas',
      'Formação e idiomas',
      'Reconhecimentos',
    ],
  },
  {
    lang: 'en',
    path: '/en/resume',
    locale: 'en-US',
    sections: [
      'About me',
      'Selected projects',
      'Experience',
      'Technical skills',
      'Education and languages',
      'Awards',
    ],
  },
] as const;

const HIDDEN = ['.hdr', '.credits', '.lang-offer', '.doc-toc', '.doc-actions', '.skip-link'];

function pdfText(file: string) {
  try {
    return execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' });
  } catch {
    return undefined;
  }
}

for (const l of LANGS) {
  test.describe(`impressão · ${l.lang}`, () => {
    test.use({ locale: l.locale, viewport: { width: 1280, height: 900 } });

    for (const theme of ['light', 'dark'] as const) {
      test(`tema ${theme}: sem casca, preto sobre branco, itens inteiros e endereço após links`, async ({
        page,
      }) => {
        await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
        // mídia de impressão antes de abrir: trocar depois dispararia as transições de cor da tela, e
        // a leitura pegaria um valor no meio do caminho (o papel não tem transição)
        await page.emulateMedia({ media: 'print' });
        await page.goto(l.path);
        await expect(page.locator('main h1')).toBeAttached();

        for (const selector of HIDDEN)
          for (const el of await page.locator(selector).all()) await expect(el).toBeHidden();

        for (const button of await page.locator('main button').all())
          await expect(button).toBeHidden();

        const colors = await page.evaluate(() => {
          const body = getComputedStyle(document.body);
          const main = getComputedStyle(document.querySelector('main')!);

          return { bg: body.backgroundColor, fg: body.color, main: main.color };
        });

        expect(colors.bg).toBe('rgb(255, 255, 255)');
        expect(colors.fg).toBe('rgb(0, 0, 0)');

        // todo texto do main em preto, sem fundo nem borda colorida (o que o PDF lido mostrou na T5.3)
        const off = await page.evaluate(() =>
          [...document.querySelectorAll('main *')].flatMap((el) => {
            const cs = getComputedStyle(el);
            const hasText = [...el.childNodes].some(
              (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim(),
            );
            const bg = cs.backgroundColor;
            const problems: string[] = [];

            if (cs.display === 'none') return [];
            if (hasText && cs.color !== 'rgb(0, 0, 0)') problems.push(`cor ${cs.color}`);
            if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'rgb(255, 255, 255)')
              problems.push(`fundo ${bg}`);

            return problems.map(
              (p) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}: ${p}`,
            );
          }),
        );

        expect(off).toEqual([]);

        const breaks = await page
          .locator('.xp-card, .doc-entry')
          .evaluateAll((els) => els.map((el) => getComputedStyle(el).breakInside));

        expect(breaks.length).toBeGreaterThan(0);
        expect(new Set(breaks)).toEqual(new Set(['avoid']));

        const links = await page.locator('main a[href^="https"]').evaluateAll((els) =>
          els.map((el) => ({
            href: el.getAttribute('href')!,
            after: getComputedStyle(el, '::after').content,
          })),
        );

        expect(links.length).toBeGreaterThan(0);
        for (const { href, after } of links) expect(after).toBe(`" (${href})"`);

        for (const name of l.sections)
          await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
      });
    }

    test('o PDF sai com páginas, as seis seções e os endereços dos links', async ({ page }) => {
      await page.goto(l.path);
      await expect(page.locator('main h1')).toBeVisible();
      mkdirSync('e2e/shots', { recursive: true });

      const file = `e2e/shots/curriculo-${l.lang}.pdf`;

      await page.pdf({ path: file, format: 'A4', preferCSSPageSize: true });

      const raw = readFileSync(file, 'latin1');
      const pages = raw.match(/\/Type\s*\/Page\b/g)?.length ?? 0;

      expect(pages).toBeGreaterThanOrEqual(1);
      test.info().annotations.push({ type: 'pdf', description: `${file}: ${pages} página(s)` });

      const text = pdfText(file);

      if (text === undefined) {
        test
          .info()
          .annotations.push({ type: 'pdf', description: 'pdftotext ausente: texto não lido' });

        return;
      }

      const flat = text.replace(/\s+/g, ' ');

      for (const name of l.sections) expect(flat).toContain(name);

      const hrefs = await page
        .locator('main a[href^="https"]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href')!));

      // o endereço pode quebrar de linha no papel; sem espaços ele aparece inteiro
      const compact = text.replace(/\s+/g, '');

      for (const href of new Set(hrefs)) expect(compact).toContain(`(${href})`);
    });
  });
}

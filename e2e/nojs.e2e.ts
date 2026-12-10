// Spec 007, T5.2 (V-10): currículo, acadêmico e contato sem JavaScript, sobre o `dist-prova` servido
// como a Netlify serve. Também: a troca aviso → formulário com JavaScript sem salto (CLS) e os seis
// 301 da T3.1 no servidor de teste. Projeto `shell` (antes: `npm run build:prova`).
import { expect, test, type Page } from '@playwright/test';

const PAGES = [
  { path: '/curriculo', lang: 'pt', more: 'Mostrar mais' },
  { path: '/academico', lang: 'pt', more: 'Mostrar mais' },
  { path: '/contato', lang: 'pt', more: 'Mostrar mais' },
  { path: '/en/resume', lang: 'en', more: 'Show more' },
  { path: '/en/academics', lang: 'en', more: 'Show more' },
  { path: '/en/contact', lang: 'en', more: 'Show more' },
];

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, more } of PAGES) {
    test(`${path}: main, um h1, conteúdo inteiro e sem "${more}"`, async ({ page }) => {
      const res = await page.goto(path);

      expect(res?.status()).toBe(200);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('main h1')).toBeVisible();
      // nenhum "Mostrar mais" visível e nenhum texto recortado: a lista longa vem inteira
      await expect(page.getByRole('button', { name: more })).toHaveCount(0);
      for (const button of await page.locator('.expandable-more').all())
        await expect(button).toBeHidden();

      const clipped = await page
        .locator('.expandable-body')
        .evaluateAll((els) => els.filter((el) => el.scrollHeight > el.clientHeight + 1).length);

      expect(clipped).toBe(0);
    });

    test(`${path}: sem rolagem horizontal em 360 px`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(path);
      expect(await overflowOf(page)).toBeLessThanOrEqual(0);
    });
  }

  for (const path of ['/contato', '/en/contact']) {
    test(`${path}: formulário oculto e mailto: visível`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.contact-form')).toBeHidden();
      await expect(page.locator('.contact-fallback')).toBeVisible();
      await expect(page.locator('.contact-fallback a[href^="mailto:"]')).toBeVisible();
    });
  }

  test('o currículo traz no HTML as seções que os 301 pedem', async ({ page }) => {
    await page.goto('/curriculo');
    for (const id of ['sobre', 'experiencias', 'competencias'])
      await expect(page.locator(`#${id}`)).toHaveCount(1);
  });
});

test.describe('com JavaScript', () => {
  for (const path of ['/contato', '/en/contact']) {
    for (const width of [390, 1280]) {
      test(`${path} em ${width} px: a troca aviso → formulário não desloca nada (CLS)`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(() => {
          (window as unknown as { __cls: number }).__cls = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as unknown as {
              value: number;
              hadRecentInput: boolean;
            }[])
              if (!entry.hadRecentInput)
                (window as unknown as { __cls: number }).__cls += entry.value;
          }).observe({ type: 'layout-shift', buffered: true });
        });
        await page.goto(path);
        await expect(page.locator('.contact-form-wrap')).toHaveAttribute('data-ready', '');
        await expect(page.locator('.contact-form')).toBeVisible();
        await expect(page.locator('.contact-fallback')).toBeHidden();
        await page.waitForTimeout(500);

        const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);

        expect(cls).toBeLessThanOrEqual(0.1);
      });
    }
  }
});

// Success Metric da 007: currículo, acadêmico e contato a até 2 cliques da home (menu + link).
test.describe('a até 2 cliques da home', () => {
  for (const [home, links] of [
    [
      '/',
      [
        ['Currículo', '/curriculo'],
        ['Acadêmico', '/academico'],
        ['Contato', '/contato'],
      ],
    ],
    [
      '/en',
      [
        ['Resume', '/en/resume'],
        ['Academics', '/en/academics'],
        ['Contact', '/en/contact'],
      ],
    ],
  ] as const) {
    for (const [name, path] of links) {
      test(`${home} → ${path}`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(home);
        await page.locator('.menu-button').click();
        await page
          .locator('.menu-panel[data-open]')
          .getByRole('link', { name, exact: true })
          .click();
        await expect(page).toHaveURL(new RegExp(`${path}$`));
        await expect(page.locator('main h1')).toBeVisible();
      });
    }
  }
});

test.describe('redirecionamentos 301 da T3.1 no servidor de teste', () => {
  for (const [from, to] of [
    ['/sobre', '/curriculo#sobre'],
    ['/experiencias', '/curriculo#experiencias'],
    ['/habilidades', '/curriculo#competencias'],
    ['/en/about', '/en/resume#sobre'],
    ['/en/experience', '/en/resume#experiencias'],
    ['/en/skills', '/en/resume#competencias'],
  ]) {
    test(`${from} → ${to}`, async ({ request, page }) => {
      const res = await request.get(from, { maxRedirects: 0 });

      expect(res.status()).toBe(301);
      expect(res.headers().location).toBe(to);

      await page.goto(from);
      expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(to);
      await expect(page.locator('main h1')).toBeVisible();
    });
  }
});

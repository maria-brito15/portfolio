// Spec 008, T6.4 (NFR-003, FR-015): hub, filmes e livros, PT e EN, claro e escuro. Sobre o `dist-prova`
// (fixture de 500 itens, servido pelo projeto `shell`) e sobre o `dist` publicado (prateleiras vazias,
// servido aqui mesmo numa porta própria): axe sem violação, `<details>` abre e fecha pelo teclado com
// foco visível, sem rolagem horizontal em 320 px. Antes: `npm run build` e `npm run build:prova`.
import { existsSync, readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { serve } from '../scripts/serveDist.mjs';

const PAGES = [
  { lang: 'pt', locale: 'pt-BR', paths: ['/pessoal', '/pessoal/filmes', '/pessoal/livros'] },
  {
    lang: 'en',
    locale: 'en-US',
    paths: ['/en/personal', '/en/personal/films', '/en/personal/books'],
  },
] as const;
const THEMES = ['light', 'dark'] as const;

let published: Server | undefined;
let publishedBase = '';

test.beforeAll(async () => {
  if (!existsSync('dist')) return;
  published = serve('dist', 0, readFileSync('netlify.toml', 'utf8'));
  await new Promise<void>((done) =>
    published!.listening ? done() : published!.once('listening', done),
  );
  publishedBase = `http://localhost:${(published.address() as AddressInfo).port}`;
});
test.afterAll(() => published?.close());

async function axe(page: Page) {
  // o hub tem uma entrada animada (opacidade 0 → 1 em 0,3 s): o axe mediria o contraste no meio dela
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running'),
  );

  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();

  return result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  );
}

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const build of ['dist-prova', 'dist'] as const) {
  for (const theme of THEMES) {
    for (const { lang, locale, paths } of PAGES) {
      test.describe(`pessoal · ${build} · ${theme} · ${lang}`, () => {
        test.use({ locale, viewport: { width: 1280, height: 900 } });

        for (const path of paths) {
          const url = () => (build === 'dist' ? `${publishedBase}${path}` : path);

          test(`${path}: axe sem violação (1280 e 390 px)`, async ({ page }) => {
            test.skip(build === 'dist' && !published, 'sem dist/: rode `npm run build` antes');
            await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
            for (const width of [1280, 390]) {
              await page.setViewportSize({ width, height: 900 });
              await page.goto(url());
              await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
              await expect(page.locator('.theme-btn')).toHaveAttribute(
                'aria-pressed',
                /true|false/,
              );
              expect(await axe(page), `${width} px`).toEqual([]);
            }
          });

          test(`${path}: sem rolagem horizontal em 320 px`, async ({ page }) => {
            test.skip(build === 'dist' && !published, 'sem dist/: rode `npm run build` antes');
            await page.setViewportSize({ width: 320, height: 800 });
            await page.goto(url());
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            expect(await overflowOf(page)).toBeLessThanOrEqual(0);
          });

          test(`${path}: <details> abre e fecha pelo teclado, com foco visível`, async ({
            page,
          }) => {
            test.skip(build === 'dist' && !published, 'sem dist/: rode `npm run build` antes');
            await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
            await page.goto(url());
            await expect(page.locator('.theme-btn')).toHaveAttribute('aria-pressed', /true|false/);

            const summaries = page.locator('details > summary');

            test.skip((await summaries.count()) === 0, 'página sem <details> (hub ou vazia)');

            // o primeiro ano que começa fechado (o mais recente começa aberto)
            const index = await page
              .locator('details')
              .evaluateAll((els) => els.findIndex((d) => !(d as HTMLDetailsElement).open));
            const target = index >= 0 ? index : 0;
            const summary = summaries.nth(target);
            const details = page.locator('details').nth(target);
            const wasOpen = await details.evaluate((d) => (d as HTMLDetailsElement).open);

            // chega pelo Tab (não por clique) para valer o :focus-visible
            await summary.evaluate((el) => {
              const before = document.createElement('button');

              before.textContent = 'antes';
              before.id = 'e2e-before';
              el.closest('details')!.before(before);
            });
            await page.locator('#e2e-before').focus();
            await page.keyboard.press('Tab');
            await expect(summary).toBeFocused();

            const ring = await summary.evaluate((el) => {
              const cs = getComputedStyle(el);

              return {
                visible: el.matches(':focus-visible'),
                outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0,
                shadow: cs.boxShadow !== 'none',
              };
            });

            expect(ring.visible).toBe(true);
            expect(ring.outline || ring.shadow, 'contorno de foco visível').toBe(true);

            await page.keyboard.press('Enter');
            await expect
              .poll(() => details.evaluate((d) => (d as HTMLDetailsElement).open))
              .toBe(!wasOpen);
            await page.keyboard.press('Space');
            await expect
              .poll(() => details.evaluate((d) => (d as HTMLDetailsElement).open))
              .toBe(wasOpen);
          });
        }
      });
    }
  }
}

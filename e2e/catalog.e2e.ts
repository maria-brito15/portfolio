// T5.1 (spec 005, V-06): o catálogo e o detalhe em um navegador de verdade, sobre o `dist-prova`
// servido como a Netlify serve (projeto `shell`; antes: `npm run build:prova`). Só teclado nos
// filtros, troca de idioma no detalhe, foco, axe nos dois temas e idiomas, console limpo (inclui
// hidratação), sem rolagem horizontal em 390 px, tudo da mesma origem e a query nunca vira DOM.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const THEMES = ['light', 'dark'] as const;
const PAGES = [
  {
    lang: 'pt',
    locale: 'pt-BR',
    list: '/projetos',
    detail: '/projetos/ecoshop',
    clear: 'Limpar filtros',
  },
  {
    lang: 'en',
    locale: 'en-US',
    list: '/en/projects',
    detail: '/en/projects/ecoshop',
    clear: 'Clear filters',
  },
] as const;

async function open(page: Page, theme: string, path: string) {
  await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.theme-btn')).toHaveAttribute('aria-pressed', /true|false/);
}

const watchConsole = (page: Page) => {
  const messages: string[] = [];

  page.on('console', (m) => ['warning', 'error'].includes(m.type()) && messages.push(m.text()));
  page.on('pageerror', (e) => messages.push(e.message));

  return messages;
};

for (const theme of THEMES) {
  for (const { lang, locale, list, detail, clear } of PAGES) {
    test.describe(`${theme} · ${lang}`, () => {
      test.use({ locale, viewport: { width: 1280, height: 800 } });

      test('só teclado: alternar chip, ver ✓, limpar e o foco vai ao título dos resultados', async ({
        page,
      }) => {
        await open(page, theme, list);

        const chip = page.locator('.cfilters__chip').first();

        await chip.focus();
        await page.keyboard.press('Enter');
        await expect(chip).toHaveAttribute('aria-pressed', 'true');
        await expect(chip).toContainText('✓');
        await expect(chip).toBeFocused();
        expect(page.url()).toContain('?stack=');

        await page.getByRole('button', { name: clear }).focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('button', { name: clear })).toHaveCount(0);
        await expect(
          page.locator('h2.catalog-sr', { hasText: /Resultados|Results/ }),
        ).toBeFocused();
        expect(page.url()).not.toContain('?');
      });

      test('o chip tem 44 px e anel de foco visível', async ({ page }) => {
        await open(page, theme, list);

        const chip = page.locator('.cfilters__chip').first();
        const box = await chip.boundingBox();

        expect(box!.height).toBeGreaterThanOrEqual(44);
        await chip.focus();

        const ring = await chip.evaluate((el) => {
          const style = getComputedStyle(el);

          return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
        });

        expect(ring.style).not.toBe('none');
        expect(ring.width).toBeGreaterThanOrEqual(2);
      });

      test('trocar o idioma no detalhe leva ao mesmo projeto', async ({ page }) => {
        await open(page, theme, detail);

        const other = lang === 'pt' ? '/en/projects/ecoshop' : '/projetos/ecoshop';

        await page.locator('.lang-switch a:not([aria-current])').click();
        await expect(page).toHaveURL(new RegExp(`${other}$`));
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('EcoShop');
      });

      test('voltar do detalhe preserva a query do catálogo', async ({ page }) => {
        await open(page, theme, `${list}?stack=typescript`);
        await expect(page.locator('.cfilters__chip[aria-pressed="true"]')).toHaveCount(1);
        await page.locator('.pcard__link').first().click();
        await expect(page.locator('.pdetail')).toBeVisible();
        await page.goBack();
        await expect(page).toHaveURL(/\?stack=typescript$/);
        await expect(page.locator('.cfilters__chip[aria-pressed="true"]')).toHaveCount(1);
      });

      for (const path of [list, detail]) {
        test(`axe sem violação em ${path}`, async ({ page }) => {
          await open(page, theme, path);

          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();

          expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
        });
      }

      test('console limpo, tudo da mesma origem e a query maliciosa nunca vira DOM', async ({
        page,
      }) => {
        const messages = watchConsole(page);
        const origins = new Set<string>();
        const evil = encodeURIComponent('<img src=x onerror=alert(1)>');

        page.on('request', (r) => {
          const url = new URL(r.url());

          if (url.protocol.startsWith('http')) origins.add(url.origin);
        });
        await open(page, theme, `${list}?stack=${evil}`);
        await page.waitForLoadState('networkidle');
        await expect(page).toHaveURL(new RegExp(`${list}$`));
        expect(await page.locator('img[onerror]').count()).toBe(0);
        expect(messages).toEqual([]);
        expect([...origins]).toEqual([new URL(page.url()).origin]);
      });

      test('console limpo com ?stack= válido (hidratação)', async ({ page }) => {
        const messages = watchConsole(page);

        await open(page, theme, `${list}?stack=typescript`);
        await page.waitForLoadState('networkidle');
        expect(messages).toEqual([]);
      });

      test('sem rolagem horizontal em 390 px', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        for (const path of [list, detail]) {
          await open(page, theme, path);

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );

          expect(overflow, path).toBeLessThanOrEqual(0);
        }
      });
    });
  }
}

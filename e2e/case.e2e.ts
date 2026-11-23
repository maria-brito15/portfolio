// T5.4 (spec 006, V-07, V-09, V-10): o estudo de caso em um navegador de verdade, sobre o
// `dist-prova` servido como a Netlify serve (projeto `shell`; antes: `npm run build:prova`).
// Tela estreita sem rolagem horizontal da página, índice acima do artigo em 390 px, tabela de
// decisões rolando DENTRO da região focável, índice por teclado (hash e `aria-current`), axe nos
// dois idiomas e temas, console limpo e capturas para a Duda (sem baseline automático).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const THEMES = ['light', 'dark'] as const;
const PAGES = [
  { lang: 'pt', locale: 'pt-BR', path: '/estudos-de-caso/whatsapp-dispatcher' },
  { lang: 'en', locale: 'en-US', path: '/en/case-studies/whatsapp-dispatcher' },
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
  for (const { lang, locale, path } of PAGES) {
    test.describe(`caso · ${theme} · ${lang}`, () => {
      test.use({ locale });

      test('390 px: sem rolagem horizontal, índice acima do artigo, tabela rola na região', async ({
        page,
      }) => {
        await page.setViewportSize({ width: 390, height: 844 });

        const messages = watchConsole(page);

        await open(page, theme, path);

        const overflow = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));

        expect(overflow.scroll).toBeLessThanOrEqual(overflow.client);

        const toc = await page.locator('.case-toc').boundingBox();
        const body = await page.locator('.case-body').boundingBox();

        expect(toc!.y).toBeLessThan(body!.y);

        const region = page.locator('.case-body [tabindex="0"]').first();

        await region.scrollIntoViewIfNeeded();
        await region.focus();
        await expect(region).toBeFocused();
        expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
        expect(messages).toEqual([]);
        await page.screenshot({ path: `e2e/shots/case-390-${theme}-${lang}.png`, fullPage: true });
      });

      test('1280 px: índice lateral e captura', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await open(page, theme, path);
        await page.screenshot({ path: `e2e/shots/case-1280-${theme}-${lang}.png`, fullPage: true });
      });

      test('teclado: Tab até um item do índice, Enter, a URL ganha o hash e aria-current muda', async ({
        page,
      }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await open(page, theme, path);

        const link = page.locator('.case-toc a').nth(2);

        await link.focus();
        await expect(link).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/#.+/);
        await expect(link).toHaveAttribute('aria-current', 'location');
        await expect(page.locator('.case-toc [aria-current="location"]')).toHaveCount(1);
      });

      test('axe: nenhuma violação', async ({ page }) => {
        await open(page, theme, path);

        const results = await new AxeBuilder({ page }).analyze();

        expect(results.violations).toEqual([]);
      });
    });
  }
}

// T5.1 (spec 009, V-08, V-13, V-16, V-18): o terminal em um navegador de verdade, sobre o `dist-prova`
// servido como a Netlify serve (projeto `shell`; antes: `npm run build:prova`). Cobre `/terminal` e
// `/en/terminal` (só teclado da abertura até `home`, foco visível, foco nunca preso, axe nos dois temas
// e idiomas com saída longa e com erro, console limpo, sem rolagem horizontal em 390 px, INP) e a 404
// (lançador lazy abre e fecha, foco, ordem de foco, oito comandos, `home`, idioma). Grupos: `-g axe`,
// `-g 404`, `-g INP`. Textos e nomes de comando vêm de `ui` e `blocks`, não de cópia.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ui } from '../src/i18n/ui';
import { COMMAND_IDS, COMMAND_NAMES } from '../src/terminal/blocks';

const THEMES = ['light', 'dark'] as const;
const LANGS = [
  {
    lang: 'pt',
    locale: 'pt-BR',
    term: '/terminal',
    home: '/',
    miss: '/nao-existe',
    // prefixo que casa um só comando (em PT e EN os nomes dos dois idiomas valem no Tab)
    partial: 'cur',
    full: 'curriculo',
  },
  {
    lang: 'en',
    locale: 'en-US',
    term: '/en/terminal',
    home: '/en',
    miss: '/en/nao-existe',
    partial: 'res',
    full: 'resume',
  },
] as const;

const FIELD = /^(Comando|Command)$/;

async function openTerminal(page: Page, theme: string, path: string) {
  await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // o terminal só monta depois da hidratação (TD-009): o campo aparece
  await expect(page.getByRole('textbox', { name: FIELD })).toBeVisible();
}

async function openMissing(page: Page, theme: string, path: string, label: string) {
  await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);

  const response = await page.goto(path);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // o botão de abrir só existe depois da hidratação (TD-010)
  await expect(page.getByRole('button', { name: label })).toBeVisible();
}

const field = (page: Page) => page.getByRole('textbox', { name: FIELD });
const entries = (page: Page) => page.locator('.terminal-entry');

// Digita o comando e dá Enter pelo teclado; espera a entrada nova entrar no registro.
async function run(page: Page, text: string) {
  const before = await entries(page).count();

  await field(page).fill(text);
  await page.keyboard.press('Enter');
  await expect(entries(page)).toHaveCount(before + 1);
  await expect(entries(page).last().locator('.t-input')).toHaveText(text);
}

const watchConsole = (page: Page) => {
  const messages: string[] = [];

  page.on('console', (m) => {
    if (!['warning', 'error'].includes(m.type())) return;
    // A 404 responde o próprio documento com status 404 (é o contrato da rota): o Chrome sempre
    // registra isso no console. Só esse aviso, e só para o endereço do documento, é ignorado.
    if (m.text().startsWith('Failed to load resource') && m.location().url === page.url()) return;
    messages.push(m.text());
  });
  page.on('pageerror', (e) => messages.push(e.message));

  return messages;
};

const ringOf = (page: Page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.activeElement as HTMLElement);

    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const axeViolations = async (page: Page) =>
  (
    await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  ).violations.map((v) => `${v.id}: ${v.nodes.length}`);

for (const theme of THEMES) {
  for (const { lang, locale, term, home, miss, partial, full } of LANGS) {
    const text = ui[lang].terminal;
    const names = COMMAND_IDS.map((id) => COMMAND_NAMES[id][lang]);

    test.describe(`terminal · ${theme} · ${lang}`, () => {
      test.use({ locale, viewport: { width: 1280, height: 800 } });

      test('só teclado: Sair é o primeiro, Tab completa, ↑/↓, Enter, e home leva à página inicial', async ({
        page,
      }) => {
        await openTerminal(page, theme, term);

        // sem autofoco: nada está focado; o 1º Tab cai em "Sair do terminal" (FR-002)
        await expect(field(page)).not.toBeFocused();
        await page.keyboard.press('Tab');

        const exit = page.getByRole('link', { name: text.exit });

        await expect(exit).toBeFocused();
        expect((await ringOf(page)).style).not.toBe('none');
        expect((await ringOf(page)).width).toBeGreaterThanOrEqual(2);

        await page.keyboard.press('Tab');
        await expect(field(page)).toBeFocused();
        expect((await ringOf(page)).style).not.toBe('none');
        expect((await ringOf(page)).width).toBeGreaterThanOrEqual(2);

        // Shift+Tab com texto no campo volta para "Sair do terminal" (log ainda vazio)
        await page.keyboard.type('zzz');
        await page.keyboard.press('Shift+Tab');
        await expect(exit).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(field(page)).toBeFocused();
        await field(page).fill('');

        // Tab completa quando há um só candidato (FR-007)
        await page.keyboard.type(partial);
        await page.keyboard.press('Tab');
        await expect(field(page)).toHaveValue(full);
        await expect(field(page)).toBeFocused();

        // Enter executa; o campo esvazia e o log ganha uma entrada
        await page.keyboard.press('Enter');
        await expect(entries(page)).toHaveCount(1);
        await expect(field(page)).toHaveValue('');

        // ↑ traz o comando de volta; ↓ no fim restaura o rascunho (vazio)
        await page.keyboard.press('ArrowUp');
        await expect(field(page)).toHaveValue(full);
        await page.keyboard.press('ArrowDown');
        await expect(field(page)).toHaveValue('');

        // foco nunca preso: Tab com campo vazio, e Tab sem candidato, saem do campo
        await page.keyboard.press('Tab');
        await expect(field(page)).not.toBeFocused();
        await expect(page.getByRole('button', { name: names[0], exact: true })).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(field(page)).toBeFocused();
        await page.keyboard.type('zzz');
        await page.keyboard.press('Tab');
        await expect(field(page)).not.toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(field(page)).toBeFocused();
        await field(page).fill('');

        // atalho por teclado executa e devolve o foco à linha de comando
        await page.getByRole('button', { name: names[0], exact: true }).focus();
        await page.keyboard.press('Enter');
        await expect(entries(page)).toHaveCount(2);
        await expect(field(page)).toBeFocused();

        // `home` leva à página inicial, no idioma da rota
        await page.keyboard.type('home');
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new RegExp(`${home === '/' ? '/$' : `${home}$`}`));
        await expect(page.locator('.terminal')).toHaveCount(0);
      });

      test('Enter em "Sair do terminal" leva à página inicial', async ({ page }) => {
        await openTerminal(page, theme, term);
        await page.getByRole('link', { name: text.exit }).focus();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new RegExp(`${home === '/' ? '/$' : `${home}$`}`));
      });

      test('o atalho de cada comando existe, tem 44 px e o log é uma região ao vivo educada', async ({
        page,
      }) => {
        await openTerminal(page, theme, term);

        const group = page.getByRole('group', { name: text.shortcutsLabel });

        for (const name of names) {
          const box = await group.getByRole('button', { name, exact: true }).boundingBox();

          expect(box!.height, name).toBeGreaterThanOrEqual(44);
        }
        await expect(group.getByRole('button')).toHaveCount(8);

        const log = page.getByRole('log');

        await expect(log).toHaveAttribute('aria-live', 'polite');
        await expect(log).toBeEmpty();
        await run(page, COMMAND_NAMES.ajuda[lang]);
        await run(page, 'xyz');
        await expect(log.locator('.terminal-entry')).toHaveCount(2);
        await expect(log).toContainText(text.notFound('xyz'));
      });

      test(`axe sem violação em ${term} com saída longa e com erro`, async ({ page }) => {
        await openTerminal(page, theme, term);
        expect(await axeViolations(page), 'antes de qualquer comando').toEqual([]);

        for (const name of names.filter((n) => n !== 'home')) await run(page, name);
        await run(page, 'xyz');
        await run(page, `${COMMAND_NAMES.projetos[lang]} xyz`);
        expect(await axeViolations(page), 'com saída longa e erro').toEqual([]);
        await page.screenshot({ path: `e2e/shots/terminal-1280-${theme}-${lang}.png` });
      });

      test('console limpo (inclui hidratação) e tudo da mesma origem', async ({ page }) => {
        const messages = watchConsole(page);
        const origins = new Set<string>();

        page.on('request', (r) => {
          const url = new URL(r.url());

          if (url.protocol.startsWith('http')) origins.add(url.origin);
        });
        await openTerminal(page, theme, term);
        await run(page, names[0]);
        await page.waitForLoadState('networkidle');
        expect(messages).toEqual([]);
        expect([...origins]).toEqual([new URL(page.url()).origin]);
      });

      test('390 px: sem rolagem horizontal, com e sem saída', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await openTerminal(page, theme, term);
        expect(await overflowOf(page), 'sem saída').toBeLessThanOrEqual(0);
        for (const name of names.filter((n) => n !== 'home')) await run(page, name);
        expect(await overflowOf(page), 'com saída').toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `e2e/shots/terminal-390-${theme}-${lang}.png`,
          fullPage: true,
        });
      });

      test(`INP ≤ 200 ms em ${COMMAND_NAMES.ajuda[lang]} e ${COMMAND_NAMES.projetos[lang]}`, async ({
        page,
      }) => {
        await page.addInitScript(() => {
          const w = window as unknown as { __inp: number[] };

          w.__inp = [];
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as PerformanceEventTiming[]) {
              if (e.interactionId) w.__inp.push(e.duration);
            }
          }).observe({
            type: 'event',
            durationThreshold: 16,
            buffered: true,
          } as PerformanceObserverInit);
        });
        await openTerminal(page, theme, term);

        for (const name of [COMMAND_NAMES.ajuda[lang], COMMAND_NAMES.projetos[lang]]) {
          await field(page).pressSequentially(name);
          await page.keyboard.press('Enter');
        }
        await expect(entries(page)).toHaveCount(2);
        // o observador entrega depois do próximo quadro
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))));
        await expect
          .poll(() => page.evaluate(() => (window as unknown as { __inp: number[] }).__inp.length))
          .toBeGreaterThan(0);

        const worst = await page.evaluate(() =>
          Math.max(...(window as unknown as { __inp: number[] }).__inp),
        );

        expect(worst).toBeLessThanOrEqual(200);
      });
    });

    test.describe(`404 · ${theme} · ${lang}`, () => {
      test.use({ locale, viewport: { width: 1280, height: 800 } });

      test('o terminal não é baixado no 1º acesso e o texto da 404 não depende dele', async ({
        page,
      }) => {
        const chunks: string[] = [];

        page.on('request', (r) => {
          if (/\/Terminal-[^/]*\.(js|css)$/.test(new URL(r.url()).pathname)) chunks.push(r.url());
        });
        await openMissing(page, theme, miss, text.openOn404);
        await page.waitForLoadState('networkidle');
        expect(chunks).toEqual([]);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui[lang].notFound.title);
        await expect(page.getByText(ui[lang].notFound.text)).toBeVisible();
        await expect(page.getByRole('link', { name: ui[lang].notFound.back })).toBeVisible();
        await expect(field(page)).toHaveCount(0);
      });

      test('abrir foca a linha de comando; "Fechar" é o 1º item do terminal e devolve o foco ao botão', async ({
        page,
      }) => {
        await openMissing(page, theme, miss, text.openOn404);
        await page.getByRole('button', { name: text.openOn404 }).click();
        await expect(field(page)).toBeFocused();

        const close = page.getByRole('button', { name: text.closeOn404 });

        // ordem de foco dentro do terminal: "Fechar o terminal" vem antes da linha de comando (G-02)
        await page.keyboard.press('Shift+Tab');
        await expect(close).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(field(page)).toBeFocused();

        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Enter');
        await expect(field(page)).toHaveCount(0);
        await expect(page.getByRole('button', { name: text.openOn404 })).toBeFocused();
        // a informação da 404 segue na página
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui[lang].notFound.title);
      });

      test('os oito comandos respondem pela 404 e home leva à página inicial', async ({ page }) => {
        await openMissing(page, theme, miss, text.openOn404);
        await page.getByRole('button', { name: text.openOn404 }).click();
        await expect(field(page)).toBeFocused();

        for (const name of names.filter((n) => n !== 'home')) {
          await run(page, name);
        }
        await expect(entries(page)).toHaveCount(names.length - 1);
        await run(page, 'xyz');
        await expect(page.getByRole('log')).toContainText(text.notFound('xyz'));

        await field(page).fill('home');
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new RegExp(`${home === '/' ? '/$' : `${home}$`}`));
        await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(
          ui[lang].notFound.title,
        );
      });

      test('com o terminal aberto, o idioma da rota muda e as entradas se redesenham sem fechar nem perder o foco', async ({
        page,
      }) => {
        await openMissing(page, theme, miss, text.openOn404);
        await page.getByRole('button', { name: text.openOn404 }).click();
        await run(page, 'xyz');
        await run(page, names[0]);
        await field(page).evaluate((el) => el.setAttribute('data-mark', 'mesmo-campo'));
        await field(page).focus();

        const other = lang === 'pt' ? 'en' : 'pt';
        const otherPath = lang === 'pt' ? '/en/nao-existe' : '/nao-existe';

        // mesma navegação do roteador que o seletor da casca faria para esta rota (ver evidence.md,
        // R-T5.1-1: `pathInLang` de endereço inexistente leva à home, então o seletor não serve aqui)
        await page.evaluate((p) => {
          window.history.pushState(null, '', p);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }, otherPath);

        await expect(
          page.getByRole('button', { name: ui[other].terminal.closeOn404 }),
        ).toBeVisible();
        await expect(page.locator('input[data-mark="mesmo-campo"]')).toBeFocused();
        await expect(entries(page)).toHaveCount(2);
        await expect(page.getByRole('log')).toContainText(ui[other].terminal.notFound('xyz'));
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui[other].notFound.title);
      });

      test('axe sem violação na 404 com o terminal fechado e aberto (saída longa e erro)', async ({
        page,
      }) => {
        await openMissing(page, theme, miss, text.openOn404);
        expect(await axeViolations(page), 'fechado').toEqual([]);
        await page.getByRole('button', { name: text.openOn404 }).click();
        await expect(field(page)).toBeFocused();
        for (const name of names.filter((n) => n !== 'home')) await run(page, name);
        await run(page, 'xyz');
        expect(await axeViolations(page), 'aberto').toEqual([]);
        await page.screenshot({ path: `e2e/shots/terminal-404-${theme}-${lang}.png` });
      });

      test('console limpo e sem rolagem horizontal em 390 px, com o terminal aberto', async ({
        page,
      }) => {
        const messages = watchConsole(page);

        await page.setViewportSize({ width: 390, height: 844 });
        await openMissing(page, theme, miss, text.openOn404);
        expect(await overflowOf(page), 'fechado').toBeLessThanOrEqual(0);
        await page.getByRole('button', { name: text.openOn404 }).click();
        for (const name of names.filter((n) => n !== 'home')) await run(page, name);
        expect(await overflowOf(page), 'aberto').toBeLessThanOrEqual(0);
        await page.waitForLoadState('networkidle');
        expect(messages).toEqual([]);
      });
    });
  }
}

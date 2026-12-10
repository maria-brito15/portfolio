// Spec 007, T5.1 (V-08, V-09): o formulário de contato sobre o `dist-prova` (configurado pelo
// `.env.prova`, valores falsos). `api.emailjs.com` é sempre respondida por `page.route`: nenhum envio
// real. Projeto `shell` (antes: `npm run build:prova`).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page, type Route } from '@playwright/test';

const EMAILJS = 'https://api.emailjs.com/**';
// O chunk do SDK: o único arquivo de `static/` que fala com a API do EmailJS.
const SDK_CHUNK = readdirSync('dist-prova/static').find(
  (f) =>
    f.endsWith('.js') &&
    readFileSync(join('dist-prova/static', f), 'utf8').includes('https://api.emailjs.com'),
);

const THEMES = ['light', 'dark'] as const;
const LANGS = [
  {
    lang: 'pt',
    path: '/contato',
    locale: 'pt-BR',
    name: 'Nome',
    email: 'E-mail',
    message: 'Mensagem',
    send: 'Enviar mensagem',
    success: /Mensagem enviada/,
    failure: /Não foi possível enviar|Sem conexão/,
    rateLimited: /Você acabou de enviar/,
    invalidEmail: /e-mail válido/,
    over: /Passou do limite em 1 caractere/,
  },
  {
    lang: 'en',
    path: '/en/contact',
    locale: 'en-US',
    name: 'Name',
    email: 'Email',
    message: 'Message',
    send: 'Send message',
    success: /Message sent/,
    failure: /couldn't be sent|No connection/,
    rateLimited: /You just sent a message/,
    invalidEmail: /valid email/,
    over: /Over the limit by 1 character/,
  },
] as const;

type Lang = (typeof LANGS)[number];

const MESSAGE = 'Olá, Duda! Esta é uma mensagem de teste do e2e, sem envio real.';

async function open(page: Page, theme: string, l: Lang) {
  // O SDK recusa navegador automatizado (`blockHeadless`); aqui o navegador finge ser comum para o
  // envio chegar à rota falsa. Sem isso, todo envio seria o erro 451 do próprio SDK.
  await page.addInitScript((t) => {
    localStorage.setItem('portfolio-theme', t);
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  }, theme);
  await page.goto(l.path);
  await expect(page.locator('.contact-form-wrap')).toHaveAttribute('data-ready', '');
}

// Conta as chamadas à API e responde cada uma com o que o caso pede.
function fakeApi(page: Page, answer: (route: Route) => Promise<void>) {
  const calls: string[] = [];

  void page.route(EMAILJS, async (route) => {
    calls.push(route.request().postData() ?? '');
    await answer(route);
  });

  return calls;
}

async function fill(page: Page, l: Lang, email = 'pessoa@exemplo.com', message = MESSAGE) {
  await page.getByLabel(l.name, { exact: true }).fill('Pessoa de Teste');
  await page.getByLabel(l.email, { exact: true }).fill(email);
  await page.getByLabel(l.message, { exact: true }).fill(message);
}

const status = (page: Page) => page.locator('.contact-form [role="status"]');

// Avisos do console: o envio que falha registra só o status (sem os campos), e isso é esperado.
function watchConsole(page: Page) {
  const messages: string[] = [];

  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type()) && !m.text().startsWith('Falha no envio'))
      messages.push(m.text());
  });
  page.on('pageerror', (e) => messages.push(e.message));

  return messages;
}

test('o SDK do EmailJS existe como chunk próprio no dist-prova', () => {
  expect(SDK_CHUNK).toBeDefined();
});

for (const theme of THEMES) {
  for (const l of LANGS) {
    test.describe(`contato · ${theme} · ${l.lang}`, () => {
      test.use({ locale: l.locale, viewport: { width: 1280, height: 900 } });

      test('abre sem requisição de terceiro e sem aviso; o SDK só baixa no primeiro foco', async ({
        page,
      }) => {
        const messages = watchConsole(page);
        const origins = new Set<string>();
        const scripts: string[] = [];

        page.on('request', (r) => {
          const url = new URL(r.url());

          if (url.protocol.startsWith('http')) origins.add(url.origin);
          if (r.resourceType() === 'script') scripts.push(url.pathname);
        });
        await open(page, theme, l);
        await page.waitForLoadState('networkidle');
        expect([...origins]).toEqual([new URL(page.url()).origin]);
        expect(scripts).not.toContain(`/static/${SDK_CHUNK}`);

        await page.getByLabel(l.name, { exact: true }).focus();
        await expect.poll(() => scripts).toContain(`/static/${SDK_CHUNK}`);
        expect(messages).toEqual([]);
      });

      test('sucesso: confirmação e formulário vazio, com uma só requisição', async ({ page }) => {
        const calls = fakeApi(page, (route) => route.fulfill({ status: 200, body: 'OK' }));

        await open(page, theme, l);
        await fill(page, l);
        await page.getByRole('button', { name: l.send }).click();
        await expect(status(page)).toContainText(l.success);
        await expect(page.getByLabel(l.message, { exact: true })).toHaveValue('');
        await expect(page.getByLabel(l.name, { exact: true })).toHaveValue('');
        expect(calls).toHaveLength(1);
        // só os três campos seguem ao serviço; a armadilha nunca
        expect(calls[0]).toContain('Pessoa de Teste');
        expect(calls[0]).not.toContain('hp_ack');
      });

      test('falha de rede: aviso com mailto: e o texto continua no campo', async ({ page }) => {
        const calls = fakeApi(page, (route) => route.abort('internetdisconnected'));

        await open(page, theme, l);
        await fill(page, l);
        await page.getByRole('button', { name: l.send }).click();
        await expect(status(page)).toContainText(l.failure);
        await expect(status(page).locator('a[href^="mailto:"]')).toBeVisible();
        await expect(page.getByLabel(l.message, { exact: true })).toHaveValue(MESSAGE);
        expect(calls).toHaveLength(1);
      });

      test('429: aviso de limite e o texto continua no campo', async ({ page }) => {
        fakeApi(page, (route) => route.fulfill({ status: 429, body: 'Too Many Requests' }));

        await open(page, theme, l);
        await fill(page, l);
        await page.getByRole('button', { name: l.send }).click();
        await expect(status(page)).toContainText(l.rateLimited);
        await expect(page.getByLabel(l.message, { exact: true })).toHaveValue(MESSAGE);
      });

      test('armadilha preenchida: 0 requisições e confirmação normal', async ({ page }) => {
        const calls = fakeApi(page, (route) => route.fulfill({ status: 200, body: 'OK' }));

        await open(page, theme, l);
        await fill(page, l);
        // um robô preenche o campo pelo DOM (ele é `inert`: nem clique nem Tab o alcançam)
        await page
          .locator('input[name="hp_ack"]')
          .evaluate((el: HTMLInputElement) => (el.value = 'robô'));
        await page.getByRole('button', { name: l.send }).click();
        await expect(status(page)).toContainText(l.success);
        await page.waitForTimeout(300);
        expect(calls).toHaveLength(0);
      });

      test('e-mail inválido: erro no campo e nenhuma requisição', async ({ page }) => {
        const calls = fakeApi(page, (route) => route.fulfill({ status: 200, body: 'OK' }));

        await open(page, theme, l);
        await fill(page, l, 'pessoa@');
        await page.getByRole('button', { name: l.send }).click();
        await expect(page.getByLabel(l.email, { exact: true })).toHaveAttribute(
          'aria-invalid',
          'true',
        );
        await expect(page.locator('#contact-email-error')).toContainText(l.invalidEmail);
        await expect(page.getByLabel(l.email, { exact: true })).toBeFocused();
        await page.waitForTimeout(300);
        expect(calls).toHaveLength(0);
      });

      test('5001 caracteres: aviso do limite, envio recusado e nada cortado', async ({ page }) => {
        const calls = fakeApi(page, (route) => route.fulfill({ status: 200, body: 'OK' }));
        const long = 'a'.repeat(5001);

        await open(page, theme, l);
        await fill(page, l, 'pessoa@exemplo.com', long);
        await expect(page.locator('#contact-message-counter')).toHaveText('5001 / 5000');
        await expect(page.locator('#contact-message-error')).toContainText(l.over);
        await page.getByRole('button', { name: l.send }).click();
        await expect(page.getByLabel(l.message, { exact: true })).toHaveValue(long);
        await page.waitForTimeout(300);
        expect(calls).toHaveLength(0);
      });

      test('duplo clique: uma só requisição', async ({ page }) => {
        const calls = fakeApi(page, async (route) => {
          await new Promise((r) => setTimeout(r, 400));
          await route.fulfill({ status: 200, body: 'OK' });
        });

        await open(page, theme, l);
        await fill(page, l);
        await page.getByRole('button', { name: l.send }).dblclick();
        await expect(status(page)).toContainText(l.success);
        expect(calls).toHaveLength(1);
      });

      test('Tab percorre os campos e o botão sem passar pela armadilha', async ({ page }) => {
        await open(page, theme, l);
        await page.getByLabel(l.name, { exact: true }).focus();

        const order: string[] = [];

        for (let i = 0; i < 3; i += 1) {
          await page.keyboard.press('Tab');
          order.push(
            await page.evaluate(
              () =>
                (document.activeElement as HTMLInputElement | null)?.name ||
                document.activeElement?.textContent ||
                '',
            ),
          );
        }
        expect(order).toEqual(['email', 'message', l.send]);
      });
    });
  }
}

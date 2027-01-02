import { expect, test } from '@playwright/test';

test('Portuguese at the root, English under /en, and the switch keeps the page', async ({
  page,
}) => {
  await page.goto('/projetos/ecoshop');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { name: 'O que aprendi' })).toBeAttached();
  // On a phone the switch is inside the menu once there is a way back to show.
  const change = async (name: string) => {
    if (test.info().project.name === 'mobile') await page.locator('.nav__menu').click();
    await page.getByRole('link', { name }).locator('visible=true').click();
  };
  await change('English');
  await expect(page).toHaveURL(/\/en\/projects\/ecoshop$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'What I learned' })).toBeAttached();
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/en\/projects$/);
  await change('Português');
  await expect(page).toHaveURL(/localhost:\d+\/projetos$/);
});

test.describe('home in Portuguese', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('every heading is translated and nothing scrolls sideways', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main > .footer')).toBeAttached({ timeout: 20_000 });
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      /Tecnologia precisa de propósito/,
      /Onde quero ir mais fundo/,
      /Da spec ao sistema/,
      /O elenco principal/,
      /companhia inteira/,
      /Os bastidores/,
      /Cada habilidade/,
      /WebTech Network/,
      /Em cena/,
      /Sempre em ensaio/,
      /Vale a pena me contratar/,
      /uma linha/,
      /Vamos criar/i,
      /Seu negócio/,
      /Este site é feito com/,
    ]);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra).toBe(0);
  });
});

import { expect, test, type Page } from '@playwright/test';

const focused = (page: Page) => page.evaluate(() => document.activeElement?.tagName);

test('the menu opens, keeps the focus, closes on Esc and gives the focus back', async ({
  page,
}) => {
  await page.goto('/sobre');
  const button = page.locator('.nav__menu');
  await button.click();
  const menu = page.locator('dialog.menu');
  await expect(menu).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const outside = await page.evaluate(() => {
      const el = document.activeElement;
      return !!el && el !== document.body && !el.closest('dialog');
    });
    expect(outside).toBe(false);
  }
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});

test('a menu link changes the page and the new heading gets the focus', async ({ page }) => {
  await page.goto('/sobre');
  await page.locator('.nav__menu').click();
  await page.locator('.menu a', { hasText: 'Projetos' }).click();
  await expect(page).toHaveURL(/\/projetos$/);
  await expect(page.locator('dialog.menu')).toBeHidden();
  await expect.poll(() => focused(page)).toBe('H1');
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the back to top button only shows far from the top, and returns there', async ({ page }) => {
  await page.goto('/projetos');
  await expect(page.locator('main h1')).toBeVisible();
  const top = page.locator('.top');
  await expect(top).not.toHaveAttribute('data-on');
  await expect(async () => {
    await page.evaluate(() => {
      scrollTo(0, innerHeight * 2);
    });
    await expect(top).toHaveAttribute('data-on', '', { timeout: 500 });
  }).toPass();
  await top.click();
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 10_000 }).toBe(0);
  await expect(top).not.toHaveAttribute('data-on');
  expect(await focused(page)).toBe('H1');
});

test('an address in the other language goes to the translated one', async ({ page }) => {
  await page.goto('/projects/juno');
  await expect(page).toHaveURL(/\/projetos\/juno$/);
  await page.goto('/en/sobre');
  await expect(page).toHaveURL(/\/en\/about$/);
});

test('an unknown address says so and leads home', async ({ page }) => {
  await page.goto('/nada');
  await expect(page.locator('main h1')).toBeAttached();
  await page.locator('.lost__back').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.hero')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const [path, words] of [
    ['/', 'WebTech Network'],
    ['/en/about', 'climate change'],
    ['/projetos/juno', 'Ed25519'],
  ] as const)
    test(`${path} can be read`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('#root')).toBeVisible();
      await expect(page.locator('#root')).toContainText(words);
    });
});

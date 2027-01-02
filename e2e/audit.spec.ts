import { expect, test } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

// One test for each thing the SEO and the accessibility reviews found.
const isPhone = () => test.info().project.name === 'mobile';

test.describe('with the stage', () => {
  test('the text of the acts is on the page while the opening runs', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('.hero__skip')).toBeVisible();
    await expect(page.locator('main h2')).toHaveCount(15);
  });

  test('someone hiring can go straight to the audition', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('link', { name: /hiring/ }).click();
    await expect(page.locator('.acts-still')).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: 'Should you hire me?' })).toBeInViewport();
  });
});

test.describe('still', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('going back with the keyboard never hides the focus under the bar', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('main > .footer')).toBeAttached();
    await page.locator('.form__send').focus();
    const hidden: string[] = [];
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press('Shift+Tab');
      const under = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el?.closest('main')) return null;
        const { left, top, width, height } = el.getBoundingClientRect();
        const over = document.elementFromPoint(left + width / 2, top + height / 2);
        return over?.closest('.nav') ? el.textContent || el.id : null;
      });
      if (under) hidden.push(under);
    }
    expect(hidden).toEqual([]);
  });

  test('a search without results can be cleared', async ({ page }) => {
    await page.goto('/en/projects?type=hardware&tech=Next.js');
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/en\/projects$/);
    await expect(page.getByRole('status')).toContainText(/^[1-9]/);
  });

  test('the note survives a look at another page, and sending is announced', async ({ page }) => {
    await page.goto('/en#contact');
    const form = page.locator('.form');
    await form.getByLabel('Name').fill('Ana');
    await page.goto('/en/about');
    await page.goto('/en#contact');
    await expect(form.getByLabel('Name')).toHaveValue('Ana');
    await form.getByLabel('Email').fill('ana@example.com');
    await form.getByLabel('Message').fill('A message long enough.');
    await form.getByRole('button').click();
    await expect(form.getByRole('status')).toContainText('email app');
  });

  test('changing the language keeps the act', async ({ page }) => {
    test.skip(isPhone(), 'same link, one size is enough');
    await page.goto('/en#reading');
    // The live acts replace the saved copy and settle first; until then the page is still moving.
    await expect(page.locator('.acts-still')).toHaveCount(0, { timeout: 20_000 });
    await expect(page.locator('#reading')).toBeInViewport();
    await page.locator('.nav__end > .language').click();
    await expect(page).toHaveURL(/localhost:\d+\/#reading$/);
    await expect(page.locator('#reading')).toBeInViewport();
  });

  test('Esc folds the side index away', async ({ page }) => {
    test.skip(isPhone(), 'no side index there');
    await page.goto('/en#reading');
    const name = page.locator('.index-rail__name').first();
    await page.locator('.index-rail').hover();
    await expect(name).toHaveCSS('opacity', '1');
    await page.keyboard.press('Escape');
    await expect(name).toHaveCSS('opacity', '0');
  });
});

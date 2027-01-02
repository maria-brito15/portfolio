import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Headless CI has no GPU, so the canvas runs in software there: these tests check behaviour and
// end states. Motion timing is reviewed on real hardware with `node scripts/review.mjs`.
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => {
    // Driver chatter from the software renderer, not from the page.
    if (m.text().includes('GPU stall due to ReadPixels')) return;
    if (['error', 'warning'].includes(m.type())) problems.push(m.text());
  });
  return problems;
}

const title = (page: Page) => page.getByRole('heading', { level: 1 });
const opacity = (page: Page) => title(page).evaluate((el) => getComputedStyle(el).opacity);

test('the name ends up as real, solid text with a clean console', async ({ page }) => {
  const problems = watchConsole(page);
  await page.goto('/en');
  await expect(title(page)).toHaveAccessibleName('Duda Brito');
  await expect.poll(() => opacity(page), { timeout: 20_000 }).toBe('1');
  expect(problems).toEqual([]);
});

test('no horizontal overflow', async ({ page }) => {
  await page.goto('/en');
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra).toBe(0);
});

test('scrolling takes the name apart and scrolling back rebuilds it', async ({ page }) => {
  await page.goto('/en');
  await expect.poll(() => opacity(page), { timeout: 20_000 }).toBe('1');
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await expect.poll(() => opacity(page)).toBe('0');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => opacity(page)).toBe('1');
});

test('an interrupted opening plays again, a finished one does not', async ({ page }) => {
  const bar = page.locator('.hero__bar');
  await page.goto('/en');
  await expect(bar).toBeVisible();
  await page.reload();
  await expect(bar).toBeVisible();
  await expect.poll(() => opacity(page), { timeout: 20_000 }).toBe('1');
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(title(page)).toBeAttached();
  await expect(bar).toBeHidden();
});

test('scrolling during the opening skips straight to the end', async ({ page }) => {
  await page.goto('/en');
  await page.waitForFunction(() => document.querySelector('.stage canvas'));
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => opacity(page), { timeout: 20_000 }).toBe('1');
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('shows the static hero at once: no canvas, no pin, no three.js', async ({ page }) => {
    const problems = watchConsole(page);
    const scripts: string[] = [];
    page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
    await page.goto('/en');
    await expect(title(page)).toBeVisible();
    expect(await opacity(page)).toBe('1');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.stage')).toHaveCount(0);
    expect(scripts.filter((s) => /Stage|lenis/i.test(s))).toEqual([]);
    const heights = await page
      .locator('.hero')
      .evaluate((el) => [el.getBoundingClientRect().height, window.innerHeight]);
    expect(heights[0]).toBe(heights[1]);
    expect(problems).toEqual([]);
  });

  test('axe finds nothing', async ({ page }) => {
    await page.goto('/en');
    await expect(title(page)).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});

test('axe finds nothing once the intro is over', async ({ page }) => {
  await page.goto('/en');
  await expect.poll(() => opacity(page), { timeout: 20_000 }).toBe('1');
  await page.waitForTimeout(1500);
  expect((await new AxeBuilder({ page }).include('.hero').analyze()).violations).toEqual([]);
});

test('the opening says who she is and what she looks for, and its links land there', async ({
  page,
}) => {
  await page.goto('/en');
  await expect.poll(() => opacity(page), { timeout: 20_000 }).toBe('1');
  await expect(page.locator('.hero__tagline')).toContainText('Software Engineering student');
  await expect(page.locator('.hero__subtitle')).toContainText('internship');
  await expect(page.locator('main > .footer')).toBeAttached({ timeout: 20_000 });
  await page.locator('.hero__actions').getByRole('link', { name: 'Get in touch' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('.finale__email')).toBeInViewport({ timeout: 20_000 });
});

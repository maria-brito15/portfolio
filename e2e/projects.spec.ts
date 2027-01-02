import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const slugs = ['juno', 'sammy', 'ecoshop', 'rabisco', 'reciclaki', 'recolhe', 'sites'];
/** Lessons are Duda's own words: until she writes them, the section stays out. */
const noLessonsYet = new Set(['rabisco']);

for (const slug of slugs)
  test(`case study ${slug}: complete, no sideways scroll, axe clean`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/en/projects/${slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const name of [
      'In short',
      'Architecture',
      'Key decisions',
      'Production log',
      'Figures and limits',
      ...(noLessonsYet.has(slug) ? [] : ['What I learned']),
    ])
      await expect(page.getByRole('heading', { name, exact: true })).toBeAttached();
    // Plain words first, then the technical part.
    await expect(page.locator('.case__half h2')).toHaveText(['The story', 'Behind the scenes']);
    await expect(page.locator('.film__beat')).toHaveText([
      'Scene 1: Context',
      'Scene 2: The problem',
      'Scene 3: Why I made it',
      'Scene 4: The turning point',
      'Scene 5: The product',
      'Scene 6: How it evolved',
      'Scene 7: Next scene',
    ]);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra).toBe(0);
    await page.waitForTimeout(1800);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });

test('the walkthrough goes to the end and back, and the questions open', async ({ page }) => {
  await page.goto('/en/projects/recolhe');
  await expect(page.locator('#still')).toHaveCount(0);
  await expect(page.getByText('The problem it solves')).toBeVisible();
  const step = page.locator('.walk__tell .mono');
  for (const name of [
    'Tell the institutions',
    'Wait for an answer',
    'Hand over the tomatoes',
    'See what was saved',
  ])
    await page.getByRole('button', { name }).click();
  await expect(step).toHaveText('Step 5/5');
  await expect(page.getByText('50 meals')).toBeVisible();
  await page.getByRole('button', { name: 'Do it again' }).click();
  await expect(step).toHaveText('Step 1/5');
  await page.locator('.faq summary').first().click();
  await expect(page.locator('.faq details[open]')).toHaveCount(1);
});

test('a cover opens its case study, and back returns to the same place', async ({ page }) => {
  await page.goto('/en/projects');
  // The saved page gives way to the live one: a link taken before that is gone a moment later.
  await expect(page.locator('#still')).toHaveCount(0);
  const link = page.getByRole('link', { name: /case study ?: ReColhe/ });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page).toHaveURL(/\/projects\/recolhe$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('.flying')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCSS('opacity', '1');
  await page.goBack();
  await expect(page).toHaveURL(/\/projects$/);
  await expect.poll(() => page.evaluate((y) => Math.abs(scrollY - y), before)).toBeLessThan(60);
});

test('filters combine, live in the address and say so when nothing matches', async ({ page }) => {
  await page.goto('/en/projects');
  await expect(page.getByRole('status')).toHaveText('36 projects');
  await page.getByRole('button', { name: 'Websites for businesses' }).click();
  await expect(page.getByRole('status')).toHaveText('3 projects');
  await expect(page).toHaveURL(/type=sites/);
  await page.getByRole('button', { name: 'Java', exact: true }).click();
  await expect(page.getByText(/No project matches/)).toBeVisible();
  await page.goto('/en/projects?type=sites&view=list');
  await expect(page.getByRole('row')).toHaveCount(4);
});

test('jumping to the end does not turn the page', async ({ page }) => {
  await page.goto('/en/projects/juno');
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await expect(page).toHaveURL(/\/projects\/juno$/);
});

test('an unknown project says so', async ({ page }) => {
  await page.goto('/en/projects/nothing');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');
});

for (const path of [
  '/en/projects',
  '/en/projects?view=list',
  '/projetos',
  '/sobre',
  '/en/about',
  '/en/nothing',
])
  test(`axe finds nothing on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(2500);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('links work at once, with no flying cover and no held scenes', async ({ page }) => {
    await page.goto('/en/projects');
    await page.getByRole('link', { name: /case study ?: Juno/ }).click();
    await expect(page).toHaveURL(/\/projects\/juno$/);
    await expect(page.locator('.flying, .stage')).toHaveCount(0);
    expect(
      await page.locator('.next__stage').evaluate((el) => getComputedStyle(el).position),
    ).not.toBe('sticky');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});

test('opening another page by its address starts at the top', async ({ page }) => {
  await page.goto('/en/projects/juno');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 2000));
  await page.waitForTimeout(500);
  await page.goto('/en/projects/sammy');
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the back button returns to the place left behind, however many projects later', async ({
  page,
}) => {
  await page.goto('/en/projects');
  // The saved HTML is swapped for the running page: wait for that before holding on to a link.
  await expect(page.locator('#still')).toHaveCount(0);
  const link = page.getByRole('link', { name: /case study ?: ReColhe/ });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page).toHaveURL(/recolhe$/);
  await expect(page.locator('.flying')).toHaveCount(0);
  await page.locator('.next__link').click();
  await expect(page).toHaveURL(/ecoshop$/);
  await expect(page.locator('.flying')).toHaveCount(0);
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect.poll(() => page.evaluate((y) => Math.abs(scrollY - y), before)).toBeLessThan(60);
});

test('opened by its address, a project still has a way back', async ({ page }) => {
  await page.goto('/en/projects/sammy');
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole('link', { name: 'Back to the show' }).click();
  await expect(page).toHaveURL(/\/en\/?$/);
});

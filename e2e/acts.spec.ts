import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

/** The acts mount when the opening ends; scrolling ends it early. */
async function open(page: Page) {
  await page.goto('/en');
  const footer = page.locator('main > .footer');
  await expect
    .poll(
      async () => {
        await page.evaluate(() => window.scrollTo(0, window.innerHeight / 2));
        return footer.count();
      },
      { timeout: 20_000 },
    )
    .toBe(1);
}
const isPhone = () => test.info().project.name === 'mobile';

test('every act is there, in order, with no sideways scroll', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    /I turn specifications/,
    /Things I love learning about/,
    /From spec to system, and again/,
    /The leading roles/,
    /And the full company/,
    /Backstage, by the numbers/,
    /Every skill, with proof/,
    /WebTech Network/,
    /On stage so far/,
    /Always in rehearsal/,
    /Should you hire me/,
    /one line of code/,
    /Let’s build/i,
    /Your business/,
    /This site is built with/,
  ]);
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra).toBe(0);
});

test('stats count up to the real numbers', async ({ page }) => {
  await open(page);
  await page.locator('.manifesto__stats').scrollIntoViewIfNeeded();
  await expect(page.locator('.manifesto__value')).toHaveText(['34', '547', '373']);
});

test('a book opens its synopsis', async ({ page }) => {
  await open(page);
  const book = page.getByRole('button', { name: /Clean Architecture/ });
  // Phones show one shelf at a time: that book waits in the queue.
  if (isPhone()) {
    const tab = page.getByRole('button', { name: /In the queue/ });
    await tab.scrollIntoViewIfNeeded();
    await tab.tap();
  }
  await book.scrollIntoViewIfNeeded();
  if (isPhone()) await book.tap();
  else await book.hover();
  await expect(book).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.reading__synopsis').locator('visible=true')).toContainText(
    'Business rules in the centre',
  );
});

test('the side index names the acts, marks the current one and goes there', async ({ page }) => {
  test.skip(isPhone(), 'phones have the act bar instead, checked with the pocket edition');
  await open(page);
  // It only shows once the opening is behind.
  await page.locator('#manifesto').evaluate((el) => el.scrollIntoView());
  const index = page.getByRole('navigation', { name: 'Acts on this page' });
  await index.getByRole('link', { name: 'Hire me?' }).click();
  await expect(index.locator('[aria-current]')).toHaveText('Hire me?', { timeout: 10_000 });
  await expect(page.getByRole('heading', { name: 'Should you hire me?' })).toBeInViewport();
});

test('each reason to hire shows its own proof, and the close leads to About', async ({ page }) => {
  await open(page);
  const reasons = page.locator('.hire__board button');
  await reasons.nth(2).click();
  await expect(reasons.nth(2)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.hire__proof:visible')).toHaveCount(1);
  await page.getByRole('link', { name: /Want to know more about me/ }).click();
  await expect(page).toHaveURL(/\/en\/about$/);
});

test('a cover flips to its blueprint', async ({ page }) => {
  await open(page);
  const cover = page.getByRole('button', { name: /^Juno/ });
  await cover.scrollIntoViewIfNeeded();
  await cover.click();
  await expect(cover).toHaveAttribute('aria-pressed', 'true');
});

test('tabbing through the projects brings each one into view', async ({ page }) => {
  test.skip(isPhone(), 'the track is vertical there');
  await open(page);
  await page.getByRole('button', { name: /^Juno/ }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  const card = page.locator('.work__card', { has: page.locator(':focus') });
  await expect
    .poll(async () => {
      const box = await card.boundingBox();
      return Boolean(box && box.x >= 0 && box.x + box.width <= 1440);
    })
    .toBe(true);
});

test('the data structures of the skills answer when asked', async ({ page }) => {
  await open(page);
  const lab = page.locator('.skills');
  await lab.getByRole('button', { name: 'Graph' }).click();
  await expect(page.locator('.net__node')).toHaveCount(87); // 54 skills and 33 projects
  await lab.getByRole('combobox').selectOption('PHP');
  await expect(page.locator('.lab__answer')).toContainText('Water Reminder');

  await lab.getByRole('button', { name: 'Heap', exact: true }).click();
  const top = page.locator('.lab__answer strong');
  const first = await top.textContent();
  await lab.getByRole('button', { name: 'Take the top' }).click();
  await expect(top).not.toHaveText(first ?? '');

  await lab.getByRole('button', { name: 'Trie' }).click();
  await lab.getByRole('textbox').fill('jav');
  await expect(page.locator('.trie__words button')).toHaveText(['Java', 'JavaScript']);
  await lab.getByRole('textbox').fill('cobol');
  await expect(page.locator('.lab__answer')).toContainText('The path ends here');

  await lab.getByRole('button', { name: 'Hash table' }).click();
  await lab.getByRole('button', { name: 'Astro', exact: true }).click();
  await expect(page.locator('.lab__answer')).toContainText('Business Sites');

  await lab.getByRole('button', { name: 'List' }).click();
  await expect(page.locator('.lab')).toHaveCount(0);
  if (isPhone()) {
    // Folded by group there: opening one closes the other.
    const group = page.locator('.skills__folds details', { hasText: 'Astro' }).first();
    await group.locator('summary').click();
    await expect(group).toContainText('Business Sites');
    await expect(page.locator('.skills__folds details[open]')).toHaveCount(1);
  } else await expect(page.getByRole('row', { name: /^Astro/ })).toContainText('Business Sites');
});

test('the form points at the first problem instead of sending', async ({ page }) => {
  await open(page);
  await page.getByLabel('Name').fill('Ana');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused();
  await expect(page.getByText('Please check the email address.')).toBeVisible();
});

test('the finale spells out as real text', async ({ page }) => {
  await open(page);
  await page.locator('.finale__contact').scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const run = document.querySelector('.finale__run');
    if (run) window.scrollTo(0, run.getBoundingClientRect().bottom + scrollY - innerHeight);
  });
  await expect
    .poll(
      () => page.locator('.finale__title').evaluate((el) => Number(getComputedStyle(el).opacity)),
      // Without a graphics card the first frames of the finale take seconds to prepare.
      { timeout: 20_000 },
    )
    .toBeGreaterThan(0.99);
});

test('axe finds nothing in the acts', async ({ page }) => {
  await open(page);
  // Judged once the scroll-driven text has finished fading in.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2500);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing is hidden, held or drawn in WebGL, and axe is happy', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
    await page.goto('/en');
    await expect(page.locator('main > .footer')).toBeAttached();
    await expect(page.locator('.stage')).toHaveCount(0);
    for (const selector of [
      '.manifesto__statement',
      '.work__card',
      '.time__entry',
      '.finale__title',
    ])
      for (const el of await page.locator(selector).all())
        expect(await el.evaluate((node) => getComputedStyle(node).opacity)).toBe('1');
    const sticky = await page
      .locator('.pipe__stage')
      .evaluate((el) => getComputedStyle(el).position);
    expect(sticky).not.toBe('sticky');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(scripts.filter((s) => /Stage|lenis/i.test(s))).toEqual([]);
  });
});

/** Scrolls to a share of the way through a held scene (0 = its start, 1 = its end). */
const scrollThrough = (page: Page, selector: string, share: number) =>
  page.locator(selector).evaluate((el, k) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + (el.scrollHeight - window.innerHeight) * k);
  }, share);

test('Act II moves through its scenes: held by the scroll, or swiped on a phone', async ({
  page,
}) => {
  await open(page);
  const left = () =>
    page
      .locator('.pipe__scene')
      .first()
      .evaluate((el) => el.getBoundingClientRect().left);
  const drawing = () => page.locator('.pipe__shared path').getAttribute('d');
  if (isPhone()) {
    await page.locator('#how').scrollIntoViewIfNeeded();
    const first = await drawing();
    await page.locator('.pipe__window').evaluate((el) => {
      el.scrollTo({ left: el.clientWidth * 3 });
    });
    await expect.poll(left).toBeLessThan(-300);
    await expect.poll(drawing).not.toBe(first);
    return;
  }
  const stage = page.locator('.pipe__stage');
  await scrollThrough(page, '.pipe', 0.02);
  await expect(stage).toBeInViewport({ ratio: 0.9 });
  const start = await left();
  await scrollThrough(page, '.pipe', 0.6);
  await expect(stage).toBeInViewport({ ratio: 0.9 });
  await expect.poll(left).toBeLessThan(start - 100);
});

test('the audition shows both sides at once, and the reasons can be checked', async ({ page }) => {
  await open(page);
  await expect(page.locator('.hire__half h3')).toHaveText([
    'Yes, if you want…',
    'Not yet, if you need…',
  ]);
  await expect(page.locator('.hire__half li')).toHaveCount(6);
  await page.locator('.hire').getByRole('link', { name: 'Check it in Reciclaki' }).click();
  await expect(page).toHaveURL(/projects\/reciclaki$/);
});

test('phones get the pocket edition, and say so once', async ({ page }) => {
  test.skip(!isPhone(), 'phones only');
  await open(page);
  const notice = page.getByRole('complementary', { name: 'Pocket edition' });
  await expect(notice).toBeVisible();
  await expect(notice).toContainText('much better on a laptop or a monitor');
  await page.locator('#manifesto').evaluate((el) => {
    el.scrollIntoView();
  });
  await expect(page.locator('.index-rail')).toBeInViewport();
  // The leading roles are a deck swiped sideways, not a column.
  const cards = page.locator('.work__card');
  await page.locator('#work').scrollIntoViewIfNeeded();
  expect(await cards.nth(1).evaluate((el) => el.getBoundingClientRect().left)).toBeGreaterThan(200);
  await notice.getByRole('button', { name: 'Got it' }).click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await open(page);
  await expect(notice).toHaveCount(0);
});

test('Backstage counts up to the numbers GitHub gave, month by month', async ({ page }) => {
  await open(page);
  await page.locator('#backstage').scrollIntoViewIfNeeded();
  const values = page.locator('.backstage__value');
  await expect(values).toHaveCount(4);
  for (const value of await values.all()) {
    const total = await value.getAttribute('data-value');
    await expect.poll(async () => (await value.textContent())?.replace(/\D/g, '')).toBe(total);
  }
  await expect(page.locator('.backstage__months li')).toHaveCount(12);
});

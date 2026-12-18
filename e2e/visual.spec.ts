import { expect, test } from '@playwright/test';

// The still version of every page, compared with an approved picture at four widths.
// The pictures stay on this machine. To take them, or after a change on purpose:
// npm run e2e -- visual --update-snapshots
test.use({ contextOptions: { reducedMotion: 'reduce' }, isMobile: false, hasTouch: false });
test.skip(() => test.info().project.name === 'mobile', 'sets its own sizes');

const pages = {
  home: '/',
  'home-en': '/en',
  projects: '/projetos',
  juno: '/projetos/juno',
  about: '/sobre',
  lost: '/nada',
};
for (const width of [375, 768, 1280, 1920])
  for (const [name, path] of Object.entries(pages))
    test(`${name} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      if (name.startsWith('home')) await expect(page.locator('main > .footer')).toBeAttached();
      await page.evaluate(async () => {
        await document.fonts.ready;
        // Pictures load when they come near: bring them all in.
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager';
            return img.decode().catch(() => null);
          }),
        );
      });
      // Film grain makes each picture ten times heavier and says nothing about the layout.
      await page.addStyleTag({ content: '.grain { display: none }' });
      await page.waitForTimeout(400);
      await expect(page).toHaveScreenshot(`${name}-${width}.png`, {
        fullPage: true,
        timeout: 20_000, // the widest pages take several seconds to capture
        maxDiffPixelRatio: 0.01,
        // The clock changes on its own.
        mask: [page.locator('.hero__top')],
      });
    });

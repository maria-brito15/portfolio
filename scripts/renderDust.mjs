// Pre-renders the static hero art (reduced motion / no WebGL) from the live, empty stage.
// Needs the dev server (npm run dev): `?still` only exists there.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { chromium } from '@playwright/test';

const url = process.env.URL ?? 'http://localhost:5173/?still';
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
for (const [name, viewport, isMobile] of [
  ['hero-dust', { width: 1920, height: 1200 }, false],
  ['hero-dust-mobile', { width: 430, height: 932 }, true],
]) {
  const context = await browser.newContext({
    viewport,
    isMobile,
    deviceScaleFactor: isMobile ? 2 : 1,
  });
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForTimeout(4000);
  await page.addStyleTag({
    content:
      'body * { visibility: hidden !important } .stage, .stage * { visibility: visible !important }',
  });
  // The opening's confetti has to be on the floor: it would sit behind the words.
  await page.waitForTimeout(20_000);
  const png = `public/images/${name}.png`;
  await page.screenshot({ path: png });
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    png,
    '-quality',
    '72',
    `public/images/${name}.webp`,
  ]);
  rmSync(png);
  await context.close();
}
await browser.close();

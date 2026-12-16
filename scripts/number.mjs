// Captures every tableau of the opening and the finished hero on the real GPU:
//   node scripts/number.mjs [desktop|mobile]
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const kind = process.argv[2] ?? 'desktop';
const out = 'review/number';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage(
  kind === 'mobile'
    ? {
        viewport: { width: 375, height: 812 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      }
    : { viewport: { width: 1440, height: 900 } },
);
page.on(
  'console',
  (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text()),
);
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(process.env.URL ?? 'http://localhost:5173/', { waitUntil: 'commit' });
const billing = () =>
  page.evaluate(() => document.querySelector('.hero__billing')?.textContent ?? '');
const since = () => page.evaluate(() => Math.round(performance.now()));
let last = '';
let n = 0;
for (;;) {
  const show = await billing();
  if (show !== last) {
    console.log(`${await since()}ms`, show || '(end)');
    last = show;
    if (!show) break;
    await page.waitForTimeout(560);
    await page.screenshot({ path: `${out}/${kind}-${String(++n).padStart(2, '0')}.png` });
    if (show === 'Wicked') {
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}/${kind}-${String(++n).padStart(2, '0')}.png` });
    }
  }
  await page.waitForTimeout(15);
}
await page.waitForTimeout(4000);
await page.screenshot({ path: `${out}/${kind}-end.png` });
await browser.close();

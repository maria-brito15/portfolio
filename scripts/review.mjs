// Screenshots of the hero's beats on the real GPU: node scripts/review.mjs [desktop|mobile] [outDir]
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const kind = process.argv[2] ?? 'desktop';
const out = process.argv[3] ?? 'review';
const url = process.env.URL ?? 'http://localhost:4173/';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
const mobile = kind === 'mobile';
const context = await browser.newContext(
  mobile
    ? {
        viewport: { width: 375, height: 812 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      }
    : { viewport: { width: 1440, height: 900 } },
);
const page = await context.newPage();
page.on(
  'console',
  (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text()),
);
page.on('pageerror', (e) => console.log('pageerror', e.message));
const shot = async (name) => {
  const t = await page.evaluate(() => Math.round(performance.now()));
  await page.screenshot({ path: `${out}/${kind}-${name}.png` });
  console.log(name, `${t}ms`);
};
await page.goto(url, { waitUntil: 'commit' });
for (const [name, at] of [
  ['1-cloud', 900],
  ['2-assembling', 1850],
  ['3-locking', 2050],
  ['4-solid', 3600],
]) {
  await page.waitForFunction((t) => performance.now() >= t, at, { polling: 10 });
  await shot(name);
}
if (!mobile) {
  await page.mouse.move(300, 350);
  await page.mouse.move(900, 520, { steps: 12 });
  await shot('5-flick');
}
console.log(
  await page.evaluate(async () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    let frames = 0;
    const start = performance.now();
    await new Promise((done) => {
      const tick = () => (
        ++frames,
        performance.now() - start < 2000 ? requestAnimationFrame(tick) : done()
      );
      requestAnimationFrame(tick);
    });
    return `${gl.getParameter(info.UNMASKED_RENDERER_WEBGL)} · ${(frames / 2).toFixed(0)} fps`;
  }),
);
for (const p of [0.15, 0.35, 0.55, 0.75, 1]) {
  await page.evaluate((v) => window.scrollTo({ top: v * innerHeight, behavior: 'instant' }), p);
  await page.waitForTimeout(500);
  await shot(`6-scroll-${Math.round(p * 100)}`);
}
await browser.close();

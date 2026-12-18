// Walks the page below the hero and captures every act.
//   node scripts/acts.mjs [firefox|chrome] [width] [height] [reduce]
import { mkdirSync, rmSync } from 'node:fs';
import { chromium, firefox } from '@playwright/test';

const [name = 'firefox', width = 1440, height = 900, reduce] = process.argv.slice(2);
const dir = `review/acts-${name}-${width}${reduce ? '-reduced' : ''}`;
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const browser =
  name === 'firefox'
    ? await firefox.launch({ firefoxUserPrefs: { 'webgl.force-enabled': true } })
    : await chromium.launch({
        channel: 'chromium',
        args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
      });
const context = await browser.newContext({
  viewport: { width: Number(width), height: Number(height) },
  reducedMotion: reduce ? 'reduce' : 'no-preference',
  ...(Number(width) < 768 && { hasTouch: true, ...(name !== 'firefox' && { isMobile: true }) }),
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message));
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type()) && !/downloadable font|GPU stall/.test(m.text()))
    console.log(m.type(), m.text().slice(0, 400));
});
await page.goto(process.env.URL ?? 'http://localhost:5173/');
await page.waitForSelector('main > .footer', { state: 'attached', timeout: 30000 });
await page.waitForTimeout(800);

const shot = async (label) => page.screenshot({ path: `${dir}/${label}.png` });
/** Scrolls like a person: in steps, so every trigger fires on the way. */
const to = async (y) => {
  await page.evaluate(async (target) => {
    const from = window.scrollY;
    const steps = Math.max(1, Math.ceil(Math.abs(target - from) / 250));
    for (let i = 1; i <= steps; i++) {
      window.scrollTo(0, from + ((target - from) * i) / steps);
      await new Promise(requestAnimationFrame);
    }
  }, y);
  await page.waitForTimeout(1300);
};
const at = (selector, progress) =>
  page.evaluate(
    ([s, p]) => {
      const box = document.querySelector(s).getBoundingClientRect();
      const top = box.top + window.scrollY;
      return top + Math.max(0, box.height - window.innerHeight) * p;
    },
    [selector, progress],
  );
const plan = {
  manifesto: [0, 0.5, 1],
  pipe: [0, 0.27, 0.52, 0.77, 1],
  work: [0, 0.25, 0.5, 0.75, 1],
  cast: [0, 0.4, 1],
  skills: [0, 1],
  time: [0, 0.5, 1],
  finale__run: [0, 0.35, 0.65, 1],
  finale__contact: [1],
};
let n = 0;
for (const [section, stops] of Object.entries(plan))
  for (const stop of stops) {
    await to(await at(`.${section}`, stop));
    if (section === 'skills' && stop === 0) await page.waitForTimeout(2500);
    await shot(`${String(n++).padStart(2, '0')}-${section}-${stop}`);
  }
console.log(
  'overflow',
  await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  'height',
  await page.evaluate(() => document.body.offsetHeight),
);
await browser.close();

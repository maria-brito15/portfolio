// Follows a cover into its case study, back, and on to the next project:
//   node scripts/transition.mjs [firefox|chrome] [width] [height]
import { mkdirSync } from 'node:fs';
import { chromium, firefox } from '@playwright/test';

const [name = 'chrome', width = 1440, height = 900] = process.argv.slice(2);
const browser =
  name === 'firefox'
    ? await firefox.launch({ firefoxUserPrefs: { 'webgl.force-enabled': true } })
    : await chromium.launch({
        channel: 'chrome',
        args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
      });
const size = { width: Number(width), height: Number(height) };
const dir = `review/transition-${name}-${width}`;
mkdirSync(dir, { recursive: true });
const context = await browser.newContext({
  viewport: size,
  hasTouch: size.width < 768,
  recordVideo: { dir, size },
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message));
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type()) && !/GPU stall|downloadable font/.test(m.text()))
    console.log(m.type(), m.text().slice(0, 300));
});
const shot = (label) => page.screenshot({ path: `${dir}/${label}.png` });
const state = () =>
  page.evaluate(() => ({
    path: location.pathname,
    y: Math.round(scrollY),
    focus: document.activeElement?.textContent?.trim().slice(0, 30),
    opacity: getComputedStyle(document.getElementById('main')).opacity,
    flying: document.querySelectorAll('.flying').length,
    title: document.title,
  }));
await page.goto(process.env.URL ?? 'http://localhost:5173/');
await page.locator('.hero__skip button').click({ timeout: 9000 });
await page.waitForSelector('main > .footer', { state: 'attached', timeout: 30000 });
await page.waitForTimeout(1500);
await page.evaluate(() => {
  const work = document.querySelector('.work');
  window.scrollTo(0, work.getBoundingClientRect().top + scrollY + innerHeight * 0.9);
});
await page.waitForTimeout(2500);
const card = page.locator('.work__card').first();
if (size.width < 1024) await card.scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
const before = await state();
await shot('0-home');
await card.locator('.work__open').click();
for (const [i, ms] of [250, 250, 250, 250, 300, 400, 900].entries()) {
  await page.waitForTimeout(ms);
  await shot(`1-${i}`);
}
await page.waitForTimeout(1500);
console.log('case', await state());
await page.goBack();
await page.waitForTimeout(1800);
console.log('home before', before.y, 'back', await state());
await shot('2-back');
await page.goForward();
await page.waitForTimeout(1500);
// Scroll on like a person until the page turns by itself.
if (size.width >= 768 || name === 'firefox') {
  await page.mouse.move(size.width / 2, size.height / 2);
  for (let i = 0; i < 160 && (await state()).path.endsWith('juno'); i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(35);
    if (i % 20 === 0) await shot(`3-${String(i).padStart(3, '0')}`);
  }
  await page.waitForTimeout(1200);
  console.log('next', await state());
  await shot('4-next');
  await page.goBack();
  await page.waitForTimeout(1500);
  console.log('back from next', await state());
}
// Jumping to the end must not turn the page.
await page.goto(new URL('/projetos/ecoshop', page.url()).href);
await page.waitForTimeout(1200);
await page.keyboard.press('End');
await page.waitForTimeout(1500);
console.log('End key', await state());
await context.close();
await browser.close();

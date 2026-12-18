// Interactions, smoothness and a video of the acts on the real GPU: node scripts/actsPlay.mjs
import { renameSync } from 'node:fs';
import { chromium } from '@playwright/test';

const url = process.env.URL ?? 'http://localhost:5173/';
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
const size = { width: 1440, height: 900 };
const open = async (options = {}) => {
  const context = await browser.newContext({ viewport: size, ...options });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(url);
  await page.waitForSelector('main > .footer', { state: 'attached', timeout: 30000 });
  await page.waitForTimeout(1500);
  return { context, page };
};

{
  const { context, page } = await open({ permissions: ['clipboard-read', 'clipboard-write'] });
  const result = await page.evaluate(async () => {
    const out = {};
    const measure = async (name, from, to) => {
      window.scrollTo(0, from);
      await new Promise((r) => setTimeout(r, 600));
      const frames = [];
      let last = performance.now();
      const start = last;
      const ms = Math.max(2500, (to - from) / 1.6);
      while (last - start < ms) {
        window.scrollTo(0, from + ((to - from) * (last - start)) / ms);
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        frames.push(now - last);
        last = now;
      }
      frames.sort((a, b) => a - b);
      out[name] = {
        fps: Math.round(1000 / (frames.reduce((a, b) => a + b) / frames.length)),
        p95: Math.round(frames[Math.floor(frames.length * 0.95)]),
        worst: Math.round(frames.at(-1)),
      };
    };
    for (const name of ['manifesto', 'pipe', 'work', 'cast', 'skills', 'time', 'finale']) {
      const box = document.querySelector(`.${name}`).getBoundingClientRect();
      const top = box.top + scrollY;
      await measure(name, top - innerHeight, top + Math.max(0, box.height - innerHeight));
    }
    return out;
  });
  console.table(result);

  const cover = page.locator('.work__cover').nth(2);
  await page.evaluate(() => {
    const w = document.querySelector('.work');
    window.scrollTo(0, w.offsetTop + (w.offsetHeight - innerHeight) * 0.36);
  });
  await page.waitForTimeout(1500);
  const box = await cover.boundingBox();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5, { steps: 8 });
  await page.waitForTimeout(260);
  await page.screenshot({ path: 'review/play-1-hover.png' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'review/play-2-blueprint.png' });

  await page.locator('.graph').scrollIntoViewIfNeeded();
  await page.waitForTimeout(3000);
  const node = page.locator('.graph__node', { hasText: 'EcoShop' });
  await node.hover();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'review/play-3-graph.png' });

  await page.locator('.finale__email').click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'review/play-4-copy.png' });
  console.log(
    'clipboard ok',
    (await page.evaluate(() => navigator.clipboard.readText())).includes('@'),
  );
  for (const key of 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(
    ' ',
  ))
    await page.keyboard.press(key);
  await page.waitForTimeout(6500);
  await page.screenshot({ path: 'review/play-5-egg.png' });
  console.log('egg', await page.locator('.finale__title').innerText());
  await context.close();
}

{
  const { context, page } = await open({ recordVideo: { dir: 'review', size } });
  const end = await page.evaluate(() => document.body.offsetHeight - innerHeight);
  for (let y = 0; y < end; y += 90) {
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(2500);
  await context.close();
  renameSync(await page.video().path(), 'review/acts.webm');
}
await browser.close();

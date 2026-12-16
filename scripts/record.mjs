// Records the hero on the real GPU and measures it: node scripts/record.mjs
import { renameSync } from 'node:fs';
import { chromium } from '@playwright/test';

const url = process.env.URL ?? 'http://localhost:4173/';
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
const desktop = { viewport: { width: 1440, height: 900 } };
const phone = {
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
};

const fps = (page) =>
  page.evaluate(async () => {
    const gaps = [];
    let last = performance.now();
    const start = last;
    // Scroll through the whole effect and back while measuring.
    await new Promise((done) => {
      const tick = (now) => {
        gaps.push(now - last);
        last = now;
        const t = (now - start) / 4000;
        window.scrollTo({
          top: Math.sin(Math.min(t, 1) * Math.PI) * innerHeight,
          behavior: 'instant',
        });
        if (t < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    gaps.sort((a, b) => a - b);
    const sum = gaps.reduce((a, b) => a + b, 0);
    return `${((gaps.length / sum) * 1000).toFixed(0)} fps avg, p95 frame ${gaps[Math.floor(gaps.length * 0.95)].toFixed(1)} ms`;
  });

for (const [name, options] of [
  ['desktop', desktop],
  ['mobile', phone],
]) {
  const context = await browser.newContext({
    ...options,
    recordVideo: { dir: 'review', size: options.viewport },
  });
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForTimeout(5400);
  if (name === 'desktop') {
    await page.mouse.move(120, 360);
    await page.mouse.move(700, 380, { steps: 45 });
    await page.mouse.move(1300, 520, { steps: 10 });
    await page.mouse.move(500, 540, { steps: 30 });
    await page.mouse.move(1350, 760, { steps: 20 });
    await page.waitForTimeout(700);
  }
  await page.evaluate(async () => {
    const start = performance.now();
    await new Promise((done) => {
      const tick = (now) => {
        const t = Math.min((now - start) / 7000, 1);
        window.scrollTo({ top: Math.sin(t * Math.PI) * innerHeight, behavior: 'instant' });
        if (t < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
  });
  await page.waitForTimeout(800);
  const video = page.video();
  await context.close();
  renameSync(await video.path(), `review/${name}.webm`);
}

for (const [name, options] of [
  ['desktop @1x', desktop],
  ['desktop @2x', { ...desktop, deviceScaleFactor: 2 }],
  ['phone', phone],
]) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForTimeout(5400);
  const vitals = await page.evaluate(
    () =>
      new Promise((done) => {
        let lcp = 'no LCP entry';
        let cls = 0;
        new PerformanceObserver((l) => {
          const e = l.getEntries().at(-1);
          lcp = `LCP ${Math.round(e.startTime)} ms (${e.element?.className || e.element?.tagName})`;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => done(`${lcp}, CLS ${cls.toFixed(4)}`), 300);
      }),
  );
  console.log(`${name}: ${await fps(page)}; ${vitals}`);
  await context.close();
}

for (const [name, viewport, reducedMotion] of [
  ['static-1440', { width: 1440, height: 900 }, 'reduce'],
  ['static-375', { width: 375, height: 812 }, 'reduce'],
  ['live-768', { width: 768, height: 1024 }, 'no-preference'],
  ['live-1920', { width: 1920, height: 1080 }, 'no-preference'],
  ['live-320', { width: 320, height: 568 }, 'no-preference'],
  ['live-landscape', { width: 844, height: 390 }, 'no-preference'],
]) {
  const context = await browser.newContext({ viewport, reducedMotion });
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForTimeout(5400);
  await page.screenshot({ path: `review/${name}.png` });
  await context.close();
}
await browser.close();

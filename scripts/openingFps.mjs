// Frame rate from the curtain to the last confetti: node scripts/openingFps.mjs
import { chromium } from '@playwright/test';

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
for (const deviceScaleFactor of [1, 2]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor });
  await page.addInitScript(() => {
    window.frames = [];
    const tick = (now) => (window.frames.push(now), requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });
  await page.goto(process.env.URL ?? 'http://localhost:4173/');
  await page.waitForTimeout(10000);
  const result = await page.evaluate(() => {
    const gaps = window.frames
      .slice(1)
      .map((t, i) => ({ at: window.frames[i], ms: t - window.frames[i] }));
    const show = gaps.filter((g) => g.at > 1200 && g.at < 9500);
    const total = show.reduce((sum, g) => sum + g.ms, 0);
    const worst = (list) => Math.round(Math.max(...list.map((g) => g.ms)));
    return `${Math.round((show.length / total) * 1000)} fps, worst frame ${worst(show)} ms (behind the closed curtain: ${worst(gaps.filter((g) => g.at <= 1200))} ms)`;
  });
  console.log(`opening @${deviceScaleFactor}x: ${result}`);
  await page.close();
}
await browser.close();

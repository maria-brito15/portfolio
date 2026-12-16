// The opening in Firefox: node scripts/firefox.mjs
import { mkdirSync } from 'node:fs';
import { firefox } from '@playwright/test';

mkdirSync('review/firefox', { recursive: true });
const browser = await firefox.launch({
  firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false },
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on(
  'console',
  (m) =>
    ['error', 'warning'].includes(m.type()) &&
    !m.text().includes('downloadable font') &&
    console.log(m.type(), m.text().slice(0, 900)),
);
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(process.env.URL ?? 'http://localhost:5173/');
await page.evaluate(() => {
  window.frames = 0;
  const tick = () => (window.frames++, requestAnimationFrame(tick));
  tick();
});
const state = () =>
  page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    return {
      frames: window.frames,
      ms: Math.round(performance.now()),
      mode: document.querySelector('.hero')?.dataset.mode,
      canvas: document.querySelectorAll('canvas').length,
      title: document.querySelector('.hero__title')?.style.opacity,
      bar: document.querySelector('.hero__bar span')?.style.transform,
      gpu: gl?.getParameter(gl.RENDERER),
      floats: Boolean(gl?.getExtension('EXT_color_buffer_float')),
      cores: navigator.hardwareConcurrency,
    };
  });
for (let i = 0; i < 12; i++) {
  await page.screenshot({ path: `review/firefox/${i}.png` });
  console.log(JSON.stringify(await state()));
  await page.waitForTimeout(250);
}
await browser.close();

// Walks every page at many sizes, reporting sideways overflow, console problems and text that
// spills out of its box, and saves full captures:  node scripts/responsive.mjs [only]
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = process.env.URL ?? 'http://localhost:5173';
const sizes = {
  phoneS: [320, 568],
  phone: [375, 812],
  phoneL: [430, 932],
  landscape: [812, 375],
  tablet: [768, 1024],
  tabletL: [1024, 768],
  laptop: [1366, 768],
  desktop: [1440, 900],
  wide: [1920, 1080],
  ultra: [2560, 1440],
};
const pages = {
  home: '/',
  about: '/sobre',
  lost: '/nada',
  projects: '/projetos',
  list: '/projetos?view=list',
  juno: '/projetos/juno',
  sites: '/projetos/sites',
  recolhe: '/projetos/recolhe',
};
const only = process.argv[2];
mkdirSync('review/responsive', { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
});
for (const [size, [width, height]] of Object.entries(sizes)) {
  if (only && !only.split(',').includes(size)) continue;
  const touch = width < 1024 || height < 500;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
  });
  for (const [name, path] of Object.entries(pages)) {
    const page = await context.newPage();
    const problems = new Set();
    page.on('pageerror', (e) => problems.add(`error: ${e.message}`));
    page.on('console', (m) => {
      if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()))
        problems.add(m.text().slice(0, 200));
    });
    await page.goto(base + path);
    if (name === 'home') {
      await page
        .locator('.hero__skip button')
        .click({ timeout: 9000 })
        .catch(() => undefined);
      await page.waitForSelector('main > .footer', { state: 'attached', timeout: 30000 });
      await page.waitForTimeout(2500);
    } else await page.waitForTimeout(1500);
    const shots = [];
    const total = await page.evaluate(() => document.body.scrollHeight);
    const step = name === 'home' ? height * 0.9 : height * 0.85;
    let n = 0;
    for (let y = 0; y < total && n < 60; y += step, n++) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(name === 'home' ? 450 : 350);
      const found = await page.evaluate(() => {
        const out = [];
        const doc = document.documentElement;
        if (doc.scrollWidth > doc.clientWidth)
          out.push(`sideways +${doc.scrollWidth - doc.clientWidth}`);
        for (const el of document.querySelectorAll(
          'h1,h2,h3,h4,p,a,button,li,dd,dt,td,th,strong',
        )) {
          if (
            el.closest(
              '.work__track, .arch, .pipe__track, pre, svg, [aria-hidden], .sr-only, .index__table',
            )
          )
            continue;
          const box = el.getBoundingClientRect();
          if (
            box.width &&
            box.bottom > 0 &&
            box.top < innerHeight &&
            (box.right > innerWidth + 1 || box.left < -1)
          )
            out.push(
              `off screen: ${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 30)}"`,
            );
        }
        return out;
      });
      found.forEach((f) => problems.add(f));
      if (n < 34) shots.push(await page.screenshot({ type: 'jpeg', quality: 60 }));
      if (!location_ok(page, path)) break;
    }
    await sheet(shots, `review/responsive/${size}-${name}.jpg`, width, height);
    console.log(
      `${size} ${width}x${height} ${name}: ${problems.size ? [...problems].join(' | ') : 'ok'}`,
    );
    await page.close();
  }
  await context.close();
}
function location_ok(page, path) {
  return new URL(page.url()).pathname === path.split('?')[0];
}
async function sheet(shots, path, width, height) {
  const cols = width > height ? 4 : 8;
  const cell = Math.round(1800 / cols);
  const page = await browser.newPage({ viewport: { width: 1800, height: 100 } });
  await page.setContent(
    `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${cell - 4}px);gap:4px;background:#666">${shots
      .map((s) => `<img style="width:100%" src="data:image/jpeg;base64,${s.toString('base64')}">`)
      .join('')}`,
  );
  await page.waitForTimeout(200);
  await page.screenshot({ path, type: 'jpeg', quality: 75, fullPage: true });
  await page.close();
}
await browser.close();

// Every text size really on screen, smallest first: node scripts/fonts.mjs [below px]
import { chromium } from '@playwright/test';

const below = Number(process.argv[2] ?? 18);
const url = process.env.URL ?? 'http://localhost:5173';
const browser = await chromium.launch();
for (const [device, width, height] of [
  ['desktop', 1440, 900],
  ['phone', 375, 812],
]) {
  const found = new Map();
  for (const path of ['/', '/projetos', '/projetos?view=list', '/projetos/ecoshop']) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url + path);
    if (path === '/') await page.waitForSelector('main > .footer', { state: 'attached' });
    await page.waitForTimeout(800);
    const texts = await page.evaluate(() => {
      const out = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const { textContent, parentElement: el } = walker.currentNode;
        const text = textContent.trim();
        if (!text || !el || el.closest('script, style, noscript, .sr-only')) continue;
        if (!el.checkVisibility()) continue;
        const named = el.closest('[class]');
        const at = el === named ? '' : ` ${el.tagName.toLowerCase()}`;
        const name = `.${String(named?.getAttribute('class')).split(' ')[0]}${at}`;
        const svg = el.closest('svg');
        const scale = svg?.viewBox.baseVal.width
          ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
          : 1;
        out.push([parseFloat(getComputedStyle(el).fontSize) * scale, name, text.slice(0, 34)]);
      }
      return out;
    });
    for (const [size, name, text] of texts) {
      const key = `${size.toFixed(1)} ${name}`;
      const entry = found.get(key) ?? { size, name, text, count: 0 };
      entry.count++;
      found.set(key, entry);
    }
    await page.close();
  }
  console.log(`\n${device}`);
  const all = [...found.values()].sort((a, b) => a.size - b.size);
  for (const { size, name, text, count } of all.filter(({ size }) => size < below))
    console.log(
      `${size.toFixed(1).padStart(5)}px  ${String(count).padStart(3)}×  ${name}  “${text}”`,
    );
}
await browser.close();

// Draws the pictures the pages need, and saves them: node scripts/renderPages.mjs
//   images/duda.webp, images/duda-dots.webp   the portrait, and the portrait printed in dots
//   images/menu-stage.webp                     the stage, for the menu
//   og/<lang>-<page>.jpg                       the picture shown when a page is shared
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { featured } from '../src/content/projects.ts';

const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const browser = await chromium.launch();
const page = await browser.newPage();
const magick = (...args) => execFileSync('magick', args);

// The portrait in dots: the darker the photo, the bigger the dot.
// The wall goes almost white and the hair almost black, so the dots draw only the person.
magick('scripts/art/duda.jpg', '-colorspace', 'Gray', '-level', '6%,74%', 'public/images/grey.png');
const photo = data('public/images/grey.png', 'image/png');
rmSync('public/images/grey.png');
magick('scripts/art/duda.jpg', '-quality', '82', 'public/images/duda.webp');
await page.setViewportSize({ width: 1152, height: 1152 });
await page.setContent('<style>*{margin:0}</style><canvas width="1152" height="1152"></canvas>');
await page.evaluate(async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const size = 1152;
  const read = new OffscreenCanvas(size, size).getContext('2d');
  read.drawImage(img, 0, 0, size, size);
  const { data: px } = read.getImageData(0, 0, size, size);
  const ctx = document.querySelector('canvas').getContext('2d');
  const paper = ctx.createLinearGradient(0, 0, size, size);
  paper.addColorStop(0, '#ff9cc6');
  paper.addColorStop(1, '#ffd98a');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0a0a0c';
  const cell = 9.5;
  const angle = Math.PI / 4;
  for (let i = -160; i < 160; i++)
    for (let j = -160; j < 160; j++) {
      const x = size / 2 + (i * Math.cos(angle) - j * Math.sin(angle)) * cell;
      const y = size / 2 + (i * Math.sin(angle) + j * Math.cos(angle)) * cell;
      if (x < 0 || y < 0 || x >= size || y >= size) continue;
      const at = (Math.floor(y) * size + Math.floor(x)) * 4;
      const light = ((px[at] * 0.3 + px[at + 1] * 0.59 + px[at + 2] * 0.11) / 255) ** 0.7;
      ctx.beginPath();
      ctx.arc(x, y, Math.sqrt(Math.max(0, 0.94 - light)) * cell * 0.74, 0, Math.PI * 2);
      ctx.fill();
    }
}, photo);
await page.screenshot({ path: 'public/images/dots.png' });
magick(
  'public/images/dots.png',
  '-resize',
  '800x800',
  '-quality',
  '50',
  'public/images/duda-dots.webp',
);
magick(
  'public/images/dots.png',
  '-resize',
  '560x560',
  '-quality',
  '40',
  'public/images/duda-dots-560.webp',
);
rmSync('public/images/dots.png');

// Share pictures. Words come from the pages themselves.
const font = (name) => data(`public/fonts/${name}.woff2`, 'font/woff2');
const css = `
  @font-face{font-family:Clash;font-weight:600;src:url(${font('clash-display-600')})}
  @font-face{font-family:Geist;font-weight:100 900;src:url(${font('geist')})}
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;padding:72px;display:flex;flex-direction:column;justify-content:flex-end;color:#ede8df;overflow:hidden;
    background:radial-gradient(45% 130% at 12% 0,#ff4f9e88,transparent),radial-gradient(40% 130% at 88% 0,#1fe08a66,transparent),radial-gradient(30% 120% at 50% 0,#ffc04555,transparent),linear-gradient(transparent 80%,#3a2418),#0a0a0c}
  body::before{content:'';position:absolute;inset:14px;border:7px dotted #ffc045;border-radius:18px}
  h1{font:600 132px/.92 Clash;letter-spacing:-.04em;max-width:1000px}
  p{font:500 34px/1.3 Geist;margin-top:24px;max-width:900px}
  small{position:absolute;top:64px;left:72px;font:600 30px Clash}
  img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
  .veil{position:absolute;inset:0;z-index:-1;background:linear-gradient(#0a0a0c99,#0a0a0c33 35%,#0a0a0cee 85%)}
  .me{inset:auto;right:80px;top:110px;width:410px;height:410px;border-radius:14px;z-index:0}`;
const shot = async (name, body) => {
  await page.setContent(`<style>${css}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/og/shot.png' });
  magick('public/og/shot.png', '-quality', '84', `public/og/${name}.jpg`);
};
mkdirSync('public/og', { recursive: true });
await page.setViewportSize({ width: 1200, height: 630 });
const dots = data('public/images/duda-dots.webp', 'image/webp');
const me = '<small>Duda Brito</small>';
for (const lang of ['pt', 'en']) {
  const say = (pt, en) => (lang === 'pt' ? pt : en);
  await shot(
    `${lang}-home`,
    `<h1>Duda<br>Brito</h1><p>${say('Arquitetura de sistemas e engenharia com IA', 'System architecture and AI-augmented engineering')}</p>`,
  );
  await shot(
    `${lang}-projects`,
    `${me}<h1>${say('Todos os projetos', 'Every project')}</h1><p>${say('O programa completo', 'The full programme')}</p>`,
  );
  await shot(
    `${lang}-about`,
    `${me}<img class="me" src="${dots}"><h1 style="max-width:600px">${say('Prazer, Duda.', 'Hi, I’m Duda.')}</h1><p>${say('Engenharia de Software, PUC Minas', 'Software Engineering, PUC Minas')}</p>`,
  );
  for (const { id, name, kind } of featured)
    await shot(
      `${lang}-${id}`,
      `<img src="${data(`public/images/work/${id}.webp`, 'image/webp')}"><div class="veil"></div>${me}<h1 style="font-size:110px">${id === 'sites' ? say('Sites de Negócios Locais', name) : name}</h1><p>${kind?.[lang] ?? ''}</p>`,
    );
}
rmSync('public/og/shot.png');

await page.setViewportSize({ width: 704, height: 440 });
await page.setContent(
  `<style>${css} body{width:704px;height:440px;padding:40px} h1{font-size:110px}</style><h1>Duda<br>Brito</h1>`,
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/images/stage.png' });
magick('public/images/stage.png', '-quality', '80', 'public/images/menu-stage.webp');
rmSync('public/images/stage.png');
await browser.close();

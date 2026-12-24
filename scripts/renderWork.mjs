// Draws the project artwork for Act III and saves it as WebP: node scripts/renderWork.mjs
//   <id>.webp            the built set, lit in the project's colour (sets here, the rest in covers.mjs)
//   <id>-blueprint.webp  the same project as its architecture
//   <id>-scene-<beat>.webp  one picture per scene of its film
// Blueprint boxes come from the project's own documentation. Nothing here is invented.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { drawCovers } from './covers.mjs';
import { drawScenes } from './scenes.mjs';
import { BOX, diagrams, edgePath, word } from '../src/content/diagrams.ts';

const sceneColor = {
  juno: '#FF4F9E',
  sammy: '#FFC045',
  ecoshop: '#1FE08A',
  reciclaki: '#FF8A1F',
  recolhe: '#1FE08A',
  sites: '#FFC045',
  rabisco: '#35A7FF',
};

const W = 1600;
const H = 1000;
const font = (name) => readFileSync(`public/fonts/${name}.woff2`).toString('base64');
const fonts = `
  @font-face { font-family: Mono; src: url(data:font/woff2;base64,${font('geist-mono')}); }
  @font-face { font-family: Clash; font-weight: 600; src: url(data:font/woff2;base64,${font('clash-display-600')}); }`;

const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const polar = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

/** Stage: back wall, beams, planked floor, footlight glow. `art` stands on the boards. */
const stage = (color, second, art) => `
  <defs>
    <radialGradient id="wall" cx=".5" cy=".42" r=".75"><stop stop-color="${color}" stop-opacity=".5"/><stop offset=".55" stop-color="${second}" stop-opacity=".2"/><stop offset="1" stop-color="#0a0a0c" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="floor" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".5"/><stop offset="1" stop-color="${second}" stop-opacity=".14"/></linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dy="26" stdDeviation="22" flood-opacity=".55"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#0f0c12"/><rect width="${W}" height="${H}" fill="url(#wall)"/>
  <g filter="url(#soft)" fill="url(#beam)"><path d="M330-40h60l330 900H210z"/><path d="M1210-40h60l120 900H880z"/><path d="M770-40h60l230 900H540z"/></g>
  <path d="M0 790h1600v210H0z" fill="#17101a"/><path d="M0 790h1600v210H0z" fill="url(#floor)"/>
  <g stroke="#0a0a0c" stroke-opacity=".45" stroke-width="3">${range(25, (i) => `<path d="M${800 + (i - 12) * 70} 790L${800 + (i - 12) * 190} 1000"/>`)}</g>
  <ellipse cx="800" cy="850" rx="560" ry="60" fill="${color}" opacity=".3" filter="url(#soft)"/>
  ${art}
  <g fill="#ffe2a0">${range(40, (i) => `<circle cx="${20 + i * 40}" cy="984" r="5"/>`)}</g>`;

const screen = (x, y, w, h, fill, body) => `
  <g transform="translate(${x} ${y})" filter="url(#shadow)"><rect width="${w}" height="${h}" rx="18" fill="${fill}"/><path d="M0 52h${w}" stroke="#0a0a0c" stroke-opacity=".25" stroke-width="2"/>
  <g fill="#0a0a0c" opacity=".45"><circle cx="28" cy="26" r="7"/><circle cx="52" cy="26" r="7"/><circle cx="76" cy="26" r="7"/></g>${body}</g>`;

const figure = (x, y, s, fill, arm = '') => `
  <g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><circle cy="-172" r="20"/><path d="M-26-146h52l-8 66 18 46h-72l18-46z"/><path d="M-14-36l-12 36h14l12-34 12 34h14l-12-36z"/><path d="${arm || 'M24-142l34 52M-24-142l-34 52'}" stroke="${fill}" stroke-width="13" stroke-linecap="round" fill="none"/></g>`;

const art = (name) =>
  `data:image/jpeg;base64,${readFileSync(`scripts/art/${name}.jpg`).toString('base64')}`;

const sets = {
  juno: stage(
    '#FF4F9E',
    '#8A5CFF',
    `
    ${screen(330, 170, 560, 400, '#7a2a63', '')}
    ${screen(480, 250, 600, 430, '#c93c83', '<g fill="#0a0a0c" opacity=".22"><rect x="36" y="88" width="240" height="26" rx="8"/><rect x="36" y="138" width="528" height="120" rx="12"/></g>')}
    ${screen(640, 340, 640, 460, '#ffe9f2', '<rect x="40" y="90" width="300" height="38" rx="10" fill="#FF4F9E"/><g fill="#d9b3c6"><rect x="40" y="150" width="420" height="16" rx="8"/><rect x="40" y="180" width="350" height="16" rx="8"/></g><g fill="#f3c2d7"><rect x="40" y="230" width="176" height="170" rx="14"/><rect x="232" y="230" width="176" height="170" rx="14"/><rect x="424" y="230" width="176" height="170" rx="14"/></g>')}
    <g transform="translate(1230 700)" filter="url(#shadow)"><circle r="92" fill="#1FE08A"/><path d="M-40 2l28 30 54-60" fill="none" stroke="#0a0a0c" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  ),
  sammy: stage(
    '#FFC045',
    '#FF4B1F',
    `
    <g stroke="#ffe2a0" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round">${range(
      7,
      (i) => {
        const [x, y] = polar(800, 690, 500, Math.PI * (1.08 + i * 0.14));
        return `<path d="M800 560L${x.toFixed(0)} ${(y + 40).toFixed(0)}"/>`;
      },
    )}</g>
    ${range(7, (i) => {
      const [x, y] = polar(800, 690, 520, Math.PI * (1.08 + i * 0.14));
      const c = ['#FF4F9E', '#1FE08A', '#35A7FF', '#8A5CFF', '#FF4B1F', '#1FE08A', '#FF4F9E'][i];
      return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})" filter="url(#shadow)"><circle r="62" fill="${c}"/><circle r="62" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>${figure(0, 40, 0.42, '#0a0a0c')}</g>`;
    })}
    <path d="M660 860h280l-30-70H690z" fill="#8c4a14"/>${figure(800, 795, 1.35, '#fff4dc', 'M24-142l58-62M-24-142l-58-62')}
    <path d="M910-0" /><path d="M911 520l56-74" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  ),
  ecoshop: stage(
    '#1FE08A',
    '#35A7FF',
    `
    <g filter="url(#shadow)"><rect x="270" y="170" width="1060" height="576" rx="22" fill="#08130e"/><image x="290" y="196" width="1020" height="503" href="${art('ecoshop')}" preserveAspectRatio="xMidYMid slice"/><rect x="270" y="170" width="1060" height="576" rx="22" fill="none" stroke="#1FE08A" stroke-width="5"/></g>
    <path d="M740 746h120l26 84H714z" fill="#0d3a27"/>
    <g transform="translate(1330 720)" filter="url(#shadow)"><path d="M0 110C-120 60-110-90 60-130 110 10 80 90 0 110z" fill="#1FE08A"/><path d="M4 106C10 30 26-30 54-104" stroke="#08130e" stroke-width="7" fill="none"/></g>`,
  ),
  rabisco: stage(
    '#35A7FF',
    '#8A5CFF',
    `<g filter="url(#shadow)"><path d="M520 790l120-620h320l120 620" fill="none" stroke="#6b4a2a" stroke-width="18" stroke-linecap="round"/><rect x="330" y="160" width="940" height="580" rx="14" fill="#f4efe6"/></g>
    <g>${range(14, (i) =>
      range(9, (j) => {
        const k = (i * 7 + j * 3) % 5;
        return i < 7 && (i + j) % 3 !== 0
          ? `<rect x="${360 + i * 64}" y="${190 + j * 60}" width="58" height="54" fill="${['#35A7FF', '#8A5CFF', '#FF4F9E', '#FFC045', '#1FE08A'][k]}" opacity="${0.35 + ((i * j) % 4) * 0.15}"/>`
          : '';
      }),
    )}</g>
    <g fill="none" stroke-linecap="round"><path d="M820 620C860 330 1000 250 1230 300" stroke="#0a0a0c" stroke-width="10"/><path d="M820 620C900 560 1060 600 1220 520" stroke="#8A5CFF" stroke-width="8"/><path d="M820 620L860 330M1000 250L1230 300" stroke="#35A7FF" stroke-width="3" stroke-dasharray="6 8"/></g>
    <g fill="#fff" stroke="#35A7FF" stroke-width="5"><rect x="808" y="608" width="24" height="24"/><rect x="1218" y="288" width="24" height="24"/><circle cx="860" cy="330" r="12"/><circle cx="1000" cy="250" r="12"/></g>
    <g transform="translate(1250 560) rotate(35)" filter="url(#shadow)"><rect x="-16" y="-220" width="32" height="200" rx="8" fill="#0a0a0c"/><rect x="-16" y="-220" width="32" height="40" rx="8" fill="#35A7FF"/><path d="M-16-20h32L0 30z" fill="#ede8df"/></g>`,
  ),
  reciclaki: stage(
    '#FF8A1F',
    '#1FE08A',
    `<g filter="url(#shadow)"><rect x="240" y="200" width="1120" height="472" rx="22" fill="#10301f"/><image x="260" y="220" width="1080" height="420" href="${art('reciclaki')}" preserveAspectRatio="xMidYMid slice"/><rect x="240" y="200" width="1120" height="472" rx="22" fill="none" stroke="#FF8A1F" stroke-width="5"/></g>
    <path d="M740 672h120l26 150H714z" fill="#4a2508"/>
    ${[
      ['#1FE08A', 300],
      ['#35A7FF', 1180],
      ['#FFC045', 1300],
    ]
      .map(
        ([c, x]) =>
          `<g transform="translate(${x} 700)" filter="url(#shadow)"><path d="M0 24h96l-10 126H10z" fill="${c}"/><rect x="-8" y="4" width="112" height="22" rx="8" fill="${c}"/><path d="M30 52l4 72M66 52l-4 72" stroke="#0a0a0c" stroke-opacity=".4" stroke-width="7" stroke-linecap="round"/></g>`,
      )
      .join('')}`,
  ),
  recolhe: stage(
    '#1FE08A',
    '#FFC045',
    `<g transform="translate(250 190)" filter="url(#shadow)"><path d="M0 40L366 0 734 40 1100 0V560L734 600 366 560 0 600z" fill="#e9f3e4"/><path d="M366 0V560M734 40V600" stroke="#0a0a0c" stroke-opacity=".14" stroke-width="3"/><g fill="none" stroke="#c4d9bd" stroke-width="20"><path d="M0 210L1100 160M0 430L1100 400M220 30L250 580M560 20L540 580M900 20L930 570"/></g>
      <circle cx="240" cy="310" r="150" fill="#1FE08A" opacity=".18"/><g fill="none" stroke="#12844f" stroke-width="9" stroke-dasharray="4 20" stroke-linecap="round"><path d="M240 310C400 120 560 120 800 150"/><path d="M240 310C460 330 620 300 930 350"/><path d="M240 310C360 480 520 500 700 480"/></g></g>
    ${[
      [490, 500, '#FF4B1F', 1.5],
      [1050, 340, '#1FB070', 1.15],
      [1180, 540, '#1FB070', 1.15],
      [950, 670, '#1FB070', 1.15],
    ]
      .map(
        ([x, y, c, k]) =>
          `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><path d="M0 0C-44-52-50-74-50-92a50 50 0 0 1 100 0c0 18-6 40-50 92z" fill="${c}"/><circle cy="-92" r="30" fill="#fff"/><path d="M-13-106v10a13 13 0 0 0 26 0v-10M0-84v14" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
      )
      .join('')}`,
  ),
  sites: stage(
    '#FFC045',
    '#FF4F9E',
    `<g filter="url(#shadow)"><rect x="150" y="170" width="880" height="500" rx="18" fill="#221a0d"/><image x="164" y="184" width="852" height="472" href="${art('paula')}" preserveAspectRatio="xMidYMin slice"/></g>
    <g filter="url(#shadow)"><rect x="700" y="350" width="760" height="436" rx="18" fill="#2b1420"/><image x="714" y="364" width="732" height="408" href="${art('portilho')}" preserveAspectRatio="xMidYMin slice"/></g>`,
  ),
  // One cover per client site, for the projects page
  ...Object.fromEntries(
    [
      ['paula', '#FFC045', '#FF8A1F'],
      ['portilho', '#FF4F9E', '#8A5CFF'],
      ['prosa', '#FF8A1F', '#1FE08A'],
    ].map(([id, key, fill]) => [
      id,
      stage(
        key,
        fill,
        `<g filter="url(#shadow)"><rect x="260" y="170" width="1080" height="610" rx="18" fill="#15120f"/><image x="274" y="184" width="1052" height="582" href="${art(id)}" preserveAspectRatio="xMidYMin slice"/></g>`,
      ),
    ]),
  ),
};

const blueprint = (id, lang) => {
  const { boxes, edges } = diagrams[id];
  const color = sceneColor[id];
  return `
  <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0l10 5-10 5z" fill="${color}"/></marker>
  <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#2a2a31" stroke-width="1.5"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="#0a0a0c"/><rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${color}" stroke-opacity=".5" stroke-width="2"/>
  <g fill="none" stroke="${color}" stroke-width="3" marker-end="url(#arrow)">${edges.map((e) => `<path d="${edgePath(boxes, e)}"/>`).join('')}</g>
  ${boxes.map(({ x, y, w, label, note, accent }) => `<rect x="${x}" y="${y}" width="${w}" height="${BOX}" fill="${accent ? color : '#141418'}" stroke="${color}" stroke-width="3"/><text x="${x + 22}" y="${y + 54}" font-family="Clash" font-weight="600" font-size="28" fill="${accent ? '#0a0a0c' : '#ede8df'}">${word(label, lang)}</text><text x="${x + 22}" y="${y + 90}" font-family="Mono" font-size="19" fill="${accent ? '#0a0a0c' : '#b9b4ab'}">${word(note, lang)}</text>`).join('')}`;
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const save = async (name, svg) => {
  await page.setContent(
    `<style>${fonts}body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${svg}</svg>`,
  );
  await page.evaluate(() => document.fonts.ready);
  const png = `public/images/work/${name}.png`;
  await page.screenshot({ path: png });
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    png,
    '-quality',
    '80',
    png.replace('.png', '.webp'),
  ]);
  rmSync(png);
};
// `node scripts/renderWork.mjs rabisco` draws one project, `covers` the ones without a case study; with no name, all of them.
const only = process.argv[2];
for (const [id, svg] of Object.entries(sets)) if (!only || id === only) await save(id, svg);
const kit = { stage, screen, figure, range };
for (const [id, svg] of Object.entries(drawCovers(kit)))
  if (!only || id === only || only === 'covers') await save(id, svg);
for (const [id, film] of Object.entries(drawScenes(kit)))
  if (!only || id === only)
    for (const [beat, svg] of Object.entries(film)) await save(`${id}-scene-${beat}`, svg);
for (const id of Object.keys(diagrams)) {
  if (only && id !== only) continue;
  await save(`${id}-blueprint`, blueprint(id, 'en'));
  await save(`${id}-blueprint-pt`, blueprint(id, 'pt'));
}
await browser.close();

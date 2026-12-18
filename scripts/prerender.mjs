// Runs after `vite build`. Opens every page in a browser and saves what it shows as plain HTML, so
// search engines, link previews and visitors without JavaScript get the whole text.
// SITE_URL (or URL, which Netlify sets) is the public address; canonical links need it.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { heroCopy } from '../src/content/hero.ts';
import { profile } from '../src/content/profile.ts';
import { featured } from '../src/content/projects.ts';
import { dur, opening } from '../src/motion/tokens.ts';

// One file per address (`sobre.html`, not `sobre/index.html`): no redirect to a trailing slash.
const site = (process.env.SITE_URL ?? process.env.URL ?? '').replace(/\/$/, '');
if (!site && process.env.CI)
  throw new Error('SITE_URL is not set: a published site needs its own address in its pages.');
const ids = featured.map(({ id }) => id);
/** One entry per page, with its address in each language. */
const pages = [
  { name: 'home', pt: '/', en: '/en' },
  { name: 'projects', pt: '/projetos', en: '/en/projects' },
  ...ids.map((id) => ({ name: id, pt: `/projetos/${id}`, en: `/en/projects/${id}` })),
  { name: 'about', pt: '/sobre', en: '/en/about' },
  { name: '404', pt: '/404', en: '/en/404', hidden: true },
];

const shell = readFileSync('dist/index.html', 'utf8');
const server = await preview({ preview: { port: 4199, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
// The still version of the page: everything is in its final place.
const context = await browser.newContext({
  reducedMotion: 'reduce',
  viewport: { width: 1280, height: 900 },
});
const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/**
 * Home opens with a show, so with JavaScript the still page is held back. A first visit reads the
 * greeting meanwhile, straight from this HTML. The other pages are simply shown as they are.
 */
const HOLD = `<script>(() => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData ||
        !document.createElement('canvas').getContext('webgl2');
      if (calm) return;
      const { classList } = document.documentElement;
      classList.add('waiting');
      try {
        if (!sessionStorage.getItem('hero:seen') && !location.hash) classList.add('splash');
      } catch {}
    })();</script>
    <style>.waiting #root,#splash{display:none}.splash #splash{display:grid;position:fixed;inset:0 0 auto;height:100svh}
    #splash p:last-child{animation:hello ${dur.md}s cubic-bezier(.625,.05,0,1) ${opening.last}s both}@keyframes hello{from{opacity:0;transform:translateY(28px)}}</style>`;
const splash = (lang) =>
  `<div id="splash" class="hero__greeting" aria-hidden="true">${heroCopy.greeting
    .map((line) => `<p>${escape(line[lang]).replace(/\*(.+?)\*/g, '<em>$1</em>')}</p>`)
    .join('')}</div>`;

/** What the page is about, for search engines. Only what the page itself says. */
const facts = (entry, lang, title, description) => {
  const url = `${site}${entry[lang]}`;
  const person = {
    '@type': 'Person',
    '@id': `${site}/#duda`,
    name: 'Maria Eduarda Brito',
    alternateName: 'Duda Brito',
    url: `${site}/`,
    sameAs: [profile.github, profile.linkedin],
  };
  const page = { name: title, description, url, inLanguage: lang === 'pt' ? 'pt-BR' : 'en' };
  const [, projects] = pages;
  const graph =
    entry.name === 'home'
      ? [
          { '@type': 'WebSite', ...page, name: 'Duda Brito', author: { '@id': person['@id'] } },
          person,
        ]
      : entry.name === 'about'
        ? [{ '@type': 'ProfilePage', ...page, mainEntity: person }]
        : entry.name === 'projects'
          ? [{ '@type': 'CollectionPage', ...page, author: person }]
          : [
              { '@type': 'WebPage', ...page, author: person },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  [lang === 'pt' ? 'Projetos' : 'Projects', projects[lang]],
                  [title.split(':')[0], entry[lang]],
                ].map(([name, path], i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name,
                  item: `${site}${path}`,
                })),
              },
            ];
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  return `<script type="application/ld+json">${json.replaceAll('<', '\\u003c')}</script>`;
};

/**
 * The scripts a page waits for before it can answer, all asked for at once. Left alone, the browser
 * only finds each one after running the one before it. Low priority: the words and the main
 * picture of the page still come first.
 */
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'));
const needs = (...keys) => {
  const found = new Set();
  const visit = (key) => {
    const { file, imports = [] } = manifest[key];
    if (found.has(file)) return;
    found.add(file);
    imports.forEach(visit);
  };
  keys.forEach(visit);
  found.delete(manifest['index.html'].file); // the page asks for this one itself
  return [...found].filter((file) => file.endsWith('.js'));
};
const views = { home: 'Home', projects: 'Projects', 404: 'NotFound' };
const pageOf = ({ name }) => `src/pages/${views[name] ?? 'CaseStudy'}.tsx`;

const results = [];
for (const entry of pages)
  for (const lang of ['pt', 'en']) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://localhost:4199${entry[lang]}`);
    await page.waitForSelector(entry.name === 'home' ? 'main > .footer' : 'main h1', {
      state: 'attached',
    });
    await page.waitForSelector('.nav', { state: 'attached' });
    await page.waitForTimeout(250);
    const { title, description, body, styles } = await page.evaluate(() => {
      // Things that only make sense while the app is running.
      for (const el of document.querySelectorAll(
        '.columns, .grain, .graph, .menu__preview, .top, #root script',
      ))
        el.remove();
      for (const el of document.querySelectorAll('.nod canvas')) el.remove();
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]').content,
        body: document.getElementById('root').innerHTML,
        styles: [...document.querySelectorAll('link[rel="stylesheet"]')].map(
          (l) => new URL(l.href).pathname,
        ),
      };
    });
    if (errors.length) throw new Error(`${entry[lang]}: ${errors.join(', ')}`);
    await page.close();

    const code = lang === 'pt' ? 'pt-BR' : 'en';
    const tags = [
      ...styles
        .filter((href) => !shell.includes(href))
        .map((href) => `<link rel="stylesheet" crossorigin href="${href}" />`),
      // Not on the about page, which opens on a portrait that needs the connection for itself.
      ...(entry.name === 'about' ? [] : needs(pageOf(entry), 'src/components/nav/Nav.tsx')).map(
        (file) => `<link rel="modulepreload" fetchpriority="low" crossorigin href="/${file}" />`,
      ),
      // The greeting is set in this one: it must not change shape while being read.
      entry.name === 'home' &&
        '<link rel="preload" href="/fonts/clash-display-500.woff2" as="font" type="font/woff2" crossorigin />',
      entry.hidden && '<meta name="robots" content="noindex" />',
      !entry.hidden && `<meta property="og:title" content="${escape(title)}" />`,
      !entry.hidden && `<meta property="og:description" content="${escape(description)}" />`,
      !entry.hidden && '<meta property="og:type" content="website" />',
      !entry.hidden &&
        `<meta property="og:locale" content="${lang === 'pt' ? 'pt_BR' : 'en_US'}" />`,
      !entry.hidden &&
        `<meta property="og:locale:alternate" content="${lang === 'pt' ? 'en_US' : 'pt_BR'}" />`,
      !entry.hidden && '<meta property="og:site_name" content="Duda Brito" />',
      !entry.hidden && '<meta name="twitter:card" content="summary_large_image" />',
      ...(site && !entry.hidden
        ? [
            `<meta property="og:image" content="${site}/og/${lang}-${entry.name}.jpg" />`,
            '<meta property="og:image:width" content="1200" />',
            '<meta property="og:image:height" content="630" />',
            `<meta property="og:image:alt" content="${escape(title)}" />`,
            `<meta property="og:url" content="${site}${entry[lang]}" />`,
            `<link rel="canonical" href="${site}${entry[lang]}" />`,
            `<link rel="alternate" hreflang="pt-BR" href="${site}${entry.pt}" />`,
            `<link rel="alternate" hreflang="en" href="${site}${entry.en}" />`,
            `<link rel="alternate" hreflang="x-default" href="${site}${entry.pt}" />`,
            facts(entry, lang, title, description),
          ]
        : []),
      // Until the app takes over, sections below the first screen wait to be laid out.
      '<style id="still">#main section:not(.hero,:first-of-type){content-visibility:auto;contain-intrinsic-size:auto 100vh}</style>',
      entry.name === 'home' && HOLD,
    ].filter(Boolean);
    const html = shell
      .replace(/<html lang="[^"]*"/, `<html lang="${code}"`)
      .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
      .replace(
        /(<meta\s+name="description"\s+content=")[^"]*/,
        (_, start) => start + escape(description),
      )
      .replace('</head>', () => `${tags.join('\n    ')}\n  </head>`)
      .replace(
        '<div id="root"></div>',
        () => `<div id="root">${body}</div>${entry.name === 'home' ? splash(lang) : ''}`,
      );
    results.push({
      file: entry.hidden
        ? `dist${lang === 'en' ? '/en' : ''}/404.html`
        : `dist${entry[lang] === '/' ? '/index' : entry[lang]}.html`,
      html,
    });
  }
await browser.close();
await server.close();

// Written at the end, so every page above was rendered from the untouched shell.
for (const { file, html } of results) {
  mkdirSync(dirname(file), { recursive: true });
  if (html.includes('localhost')) throw new Error(`${file} points to this computer`);
  writeFileSync(file, html);
}
if (site) {
  const urls = pages
    .filter(({ hidden }) => !hidden)
    .flatMap(({ pt, en }) => [pt, en].map((path) => `  <url><loc>${site}${path}</loc></url>`));
  writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
  writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
} else console.warn('SITE_URL is not set: share pictures, canonical and hreflang links left out.');

/**
 * Content-Security-Policy, as a Netlify `_headers` file: the inline scripts above are allowed by
 * their hash, so the policy follows them whenever they change. Reported only, not yet enforced.
 */
const hashes = new Set(
  results.flatMap(({ html }) =>
    [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
      ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
    ),
  ),
);
const policy = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].join(' ')}`,
  // React and GSAP set styles on elements; the opening's hold is a small inline sheet.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://api.emailjs.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');
writeFileSync('dist/_headers', `/*\n  Content-Security-Policy-Report-Only: ${policy}\n`);
console.log(`prerendered ${results.length} pages`);

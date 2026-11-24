// Spec 009, T2.4 (V-10, FR-009, G-04, G-09): o HTML pré-renderizado de /terminal e /en/terminal tem
// conteúdo útil sem JavaScript. Antes da T3.1 a rota ainda é a página antiga; por isso o teste importa
// `TerminalPage.next.tsx` direto e a renderiza no servidor (react-dom/static, como o `renderRoute`),
// dentro da casca `bare`; depois da T3.1 o mesmo teste passa a ler o HTML real da rota.
// Roda no projeto `unit` (Node, sem jsdom). Só contagens e trechos curtos: nada de imprimir o HTML.
import { createElement } from 'react';
import { prerender } from 'react-dom/static';
import { bootSource } from '../src/boot/boot';
import { assembleDocument, type RenderedRoute } from '../src/entry-server';
import SiteShell from '../src/components/shell/SiteShell';
import TerminalPage from '../src/pages/TerminalPage.next';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { ui } from '../src/i18n/ui';
import { RouterProvider } from '../src/router';
import { ThemeProvider } from '../src/hooks/useTheme';
import { menuRoutes } from '../src/terminal/sources';
import { routes } from '../src/data/routes';
import type { Lang } from '../src/types';

const TEMPLATE = [
  '<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8" />',
  `<script id="boot">\n${bootSource()}\n</script>`,
  '<!-- seo:head -->\n<!-- /seo:head -->',
  '</head><body><div id="root"></div><!-- seo:body --><noscript>x</noscript><!-- /seo:body --></body></html>',
].join('\n');

const BASE = 'https://mariabdev.netlify.app';
const CASES: { path: string; lang: Lang }[] = [
  { path: '/terminal', lang: 'pt' },
  { path: '/en/terminal', lang: 'en' },
];

/* eslint-disable react/no-children-prop -- arquivo .ts sem JSX: `children` por prop tipa com os provedores */
async function render(path: string, lang: Lang) {
  const page = createElement(SiteShell, { bare: true, children: createElement(TerminalPage) });
  const theme = createElement(ThemeProvider, { children: page });
  const language = createElement(LanguageProvider, { children: theme });
  const { prelude } = await prerender(
    createElement(RouterProvider, { initial: path, children: language }),
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  );
  const rendered: RenderedRoute = {
    routeId: 'terminal',
    lang,
    status: 200,
    bare: true,
    html: await new Response(prelude).text(),
  };

  return { html: rendered.html, doc: assembleDocument({ template: TEMPLATE, rendered }) };
}

/* eslint-enable react/no-children-prop */

const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;

describe.each(CASES)('HTML pré-renderizado de $path ($lang)', ({ path, lang }) => {
  const text = ui[lang].terminal;
  const page = () => render(path, lang);

  it('um main, um h1 "Terminal", lang e data-shell="bare"', async () => {
    const { doc } = await page();

    expect(count(doc, /<main[ >]/g)).toBe(1);
    expect(count(doc, /<h1[ >]/g)).toBe(1);
    expect(doc).toContain(`<h1>${text.title}</h1>`);
    expect(doc).toContain(`<html lang="${lang === 'pt' ? 'pt-BR' : 'en'}" data-shell="bare">`);
  });

  it('"Sair do terminal" é o primeiro link do main, e leva à home no idioma', async () => {
    const { html } = await page();
    const main = html.slice(html.indexOf('<main'));
    const first = /<(a|button|input)\b[^>]*>/.exec(main);

    expect(first?.[1]).toBe('a');
    expect(first?.[0]).toContain(`href="${lang === 'pt' ? '/' : '/en'}"`);
    expect(main.indexOf(text.exit)).toBeLessThan(main.indexOf('<h1'));
  });

  it('a lista de rotas do menu vem como links, lida da tabela', async () => {
    const { html } = await page();
    const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
    const menu = menuRoutes(lang);

    expect(menu.length).toBeGreaterThan(0);
    expect(nav).toContain(text.pagesLabel);
    expect(count(nav, /<a /g)).toBe(menu.length);
    for (const route of menu) expect(nav).toContain(`href="${route.href}"`);
  });

  it('traz a mensagem sem JavaScript depois da lista, e a dica; não traz o formulário', async () => {
    const { html } = await page();

    expect(html).toContain(text.noJs);
    expect(html.indexOf(text.noJs)).toBeGreaterThan(html.indexOf('</nav>'));
    expect(html).toContain(text.hint);
    expect(count(html, /<form[ >]/g)).toBe(0);
    expect(count(html, /<input[ >]/g)).toBe(0);
    expect(count(html, /role="log"/g)).toBe(0);
  });

  it('o terminal fica fora do menu: /terminal não aparece na lista de páginas', async () => {
    const { html } = await page();
    const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));

    expect(nav).not.toContain(`href="${path}"`);
  });

  it('canonical e hreflang recíprocos entre /terminal e /en/terminal (G-09)', async () => {
    const { doc } = await page();
    const own = lang === 'pt' ? '/terminal' : '/en/terminal';
    const alternates = [
      ...doc.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g),
    ].map((m) => [m[1], m[2]]);

    expect(doc).toContain(`rel="canonical" href="${BASE}${own}"`);
    expect(alternates).toEqual([
      ['pt-BR', `${BASE}/terminal`],
      ['en', `${BASE}/en/terminal`],
      ['x-default', `${BASE}/terminal`],
    ]);
  });
});

describe('rota', () => {
  it('terminal segue bare e fora do menu', () => {
    const route = routes.find((r) => r.id === 'terminal');

    expect(route?.bare).toBe(true);
    expect(route?.menu).not.toBe(true);
  });
});

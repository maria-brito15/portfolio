// T4.1 (V-09, TD-008): o HTML de cada rota × idioma, gerado em memória por `renderRoute` e montado
// por `assembleDocument`, tem `<main>`, um só `<h1>`, a casca (menos o terminal), `lang`, `hreflang`
// recíproco (404 sem), o boot antes do CSS e síncrono, e `data-shell="bare"` só no terminal.
// Roda no projeto `unit` (Node, sem jsdom nem o setup.ts que troca `lazyPages`).
import { bootSource } from '../src/boot/boot';
import { assembleDocument, renderRoute, type RenderedRoute } from '../src/entry-server';
import { projects } from '../src/content/projects.content';
import { routes } from '../src/data/routes';

// O que o `vite build` entrega em `dist/index.html`: boot, marcadores do SEO, CSS e script do site.
const TEMPLATE = [
  '<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8" />',
  `<script id="boot">\n${bootSource()}\n</script>`,
  '<!-- seo:head -->\n<!-- /seo:head -->',
  '<link rel="stylesheet" crossorigin href="/static/index-abc.css">',
  '<script type="module" crossorigin src="/static/index-abc.js"></script>',
  '</head><body><div id="root"></div><!-- seo:body --><noscript>x</noscript><!-- /seo:body --></body></html>',
].join('\n');

const PATHS = routes
  .filter((route) => !route.prova && !route.pattern)
  .flatMap((route) => [
    {
      id: route.id,
      path: route.path,
      lang: 'pt' as const,
      enPath: route.enPath,
      ptPath: route.path,
    },
    {
      id: route.id,
      path: route.enPath,
      lang: 'en' as const,
      enPath: route.enPath,
      ptPath: route.path,
    },
  ]);

const rendered = new Map<string, { page: RenderedRoute; doc: string }>();

async function build(path: string) {
  const known = rendered.get(path);

  if (known) return known;

  const page = await renderRoute(path);
  const entry = { page, doc: assembleDocument({ template: TEMPLATE, rendered: page }) };

  rendered.set(path, entry);

  return entry;
}

const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;
const alternates = (doc: string) =>
  [...doc.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
    m[1],
    m[2],
  ]);

describe('pré-render de cada rota × idioma (FR-028)', () => {
  it.each(PATHS)(
    '$path ($lang) tem main, um h1, lang e a casca certa',
    async ({ id, path, lang }) => {
      const { page, doc } = await build(path);
      const bare = id === 'terminal';

      expect(page.status).toBe(200);
      expect(page.routeId).toBe(id);
      expect(count(doc, /<main[ >]/g)).toBe(1);
      expect(count(doc, /<h1[ >]/g)).toBe(1);
      expect(doc).toMatch(new RegExp(`<html lang="${lang === 'pt' ? 'pt-BR' : 'en'}"`));
      expect(count(doc, /class="deco-stripe"/g)).toBe(1);
      // casca: cabeçalho, skip link e rodapé em toda rota, menos na sem casca
      expect(count(doc, /<header class="hdr"/g)).toBe(bare ? 0 : 1);
      expect(count(doc, /class="skip-link"/g)).toBe(bare ? 0 : 1);
      expect(count(doc, /<footer class="credits"/g)).toBe(bare ? 0 : 1);
      // A faixa de idioma (emenda da 002 aprovada em 2026-12-10): vem no HTML das páginas em
      // português com casca, escondida por CSS até o boot marcar `html[data-lang-offer]`; nunca em
      // inglês nem na rota sem casca. O texto e o link são os da página.
      expect(count(doc, /class="lang-offer"/g)).toBe(lang === 'pt' && !bare ? 1 : 0);
      if (lang === 'pt' && !bare) expect(doc).toMatch(/hrefLang="en"|hreflang="en"/);
    },
  );

  it.each(PATHS)(
    '$path ($lang): título, canonical e hreflang recíproco',
    async ({ path, lang, enPath, ptPath }) => {
      const { doc } = await build(path);
      const base = 'https://mariabdev.netlify.app';
      const own = lang === 'pt' ? ptPath : enPath;

      expect(doc).toMatch(/<title>[^<]+<\/title>/);
      expect(doc).toContain(`rel="canonical" href="${base}${own}"`);
      expect(alternates(doc)).toEqual([
        ['pt-BR', `${base}${ptPath}`],
        ['en', `${base}${enPath}`],
        ['x-default', `${base}${ptPath}`],
      ]);
    },
  );

  it.each(['/xyz', '/en/xyz'])(
    '%s é a 404: status 404, um h1, sem canonical nem hreflang',
    async (path) => {
      const { page, doc } = await build(path);

      expect(page.status).toBe(404);
      expect(page.routeId).toBe('notFound');
      expect(count(doc, /<h1[ >]/g)).toBe(1);
      expect(count(doc, /<main[ >]/g)).toBe(1);
      expect(alternates(doc)).toEqual([]);
      expect(doc).not.toContain('rel="canonical"');
      expect(doc).toContain('noindex');
      expect(doc).toMatch(new RegExp(`<html lang="${path.startsWith('/en') ? 'en' : 'pt-BR'}"`));
    },
  );

  it('data-shell="bare" só no HTML do terminal (nos dois idiomas)', async () => {
    for (const { path, id } of PATHS) {
      const { doc } = await build(path);

      expect(doc.includes('data-shell="bare"'), path).toBe(id === 'terminal');
    }
  });

  it.each(projects.flatMap((p) => [`/projetos/${p.id}`, `/en/projects/${p.id}`]))(
    '%s (detalhe): ficha completa no HTML, um h1, lang, título e hreflang recíproco com o id',
    async (path) => {
      const { page, doc } = await build(path);
      const id = path.split('/').pop()!;
      const en = path.startsWith('/en');
      const project = projects.find((p) => p.id === id)!;
      const base = 'https://mariabdev.netlify.app';

      expect(page.routeId).toBe('projeto');
      expect(page.status).toBe(200);
      expect(count(doc, /<h1[ >]/g)).toBe(1);
      expect(doc).toContain(`<h1 id="projeto-titulo">${project.name[en ? 'en' : 'pt']}</h1>`);
      expect(doc).toContain(en ? 'Technical sheet' : 'Ficha técnica');
      expect(doc).toMatch(new RegExp(`<html lang="${en ? 'en' : 'pt-BR'}"`));
      expect(doc).toContain(
        `<title>${project.name[en ? 'en' : 'pt']}: ${en ? 'project' : 'projeto'} | Duda Brito</title>`,
      );
      expect(alternates(doc)).toEqual([
        ['pt-BR', `${base}/projetos/${id}`],
        ['en', `${base}/en/projects/${id}`],
        ['x-default', `${base}/projetos/${id}`],
      ]);
    },
  );

  it('o catálogo sai com um cartão por projeto, sem JavaScript', async () => {
    const { doc } = await build('/projetos');

    expect(count(doc, /class="pcard"/g)).toBe(projects.length);
    expect(doc).toContain('Como a nota é calculada');
  });

  it('o script de boot vem antes do CSS e do script do site, e é síncrono', async () => {
    const { doc } = await build('/curriculo');
    const boot = doc.indexOf('<script id="boot">');

    expect(boot).toBeGreaterThan(-1);
    expect(boot).toBeLessThan(doc.indexOf('<link rel="stylesheet"'));
    expect(boot).toBeLessThan(doc.indexOf('type="module"'));
    expect(doc.slice(boot, doc.indexOf('>', boot))).not.toMatch(/async|defer|module/);
  });

  it('o <noscript> antigo sai e o conteúdo vem dentro do #root', async () => {
    const { doc } = await build('/curriculo');

    expect(doc).not.toContain('<noscript>');
    expect(doc).toMatch(/<div id="root"><[^]*<main/);
  });

  it('modulepreload entra no head quando o plugin passa os chunks', async () => {
    const { page } = await build('/curriculo');
    const doc = assembleDocument({
      template: TEMPLATE,
      rendered: page,
      preload: ['/static/Sobre-1.js'],
    });

    expect(doc).toContain('<link rel="modulepreload" href="/static/Sobre-1.js" />');
  });

  it('sem #root no template, falha alto', async () => {
    const { page } = await build('/curriculo');

    expect(() => assembleDocument({ template: '<html></html>', rendered: page })).toThrow(/root/);
  });
});

describe('o conteúdo vem inteiro no HTML, sem JavaScript (FR-028)', () => {
  it.each(PATHS)(
    '$path: sem trecho adiado (template B:, bloco escondido, script inline) e o h1 está dentro do main',
    async ({ path }) => {
      const { doc } = await build(path);

      expect(doc).not.toMatch(/<template id="B:/);
      expect(doc).not.toMatch(/id="S:\d+"/);
      expect(doc).not.toMatch(/\$R[CSX]\(/);
      expect(doc).not.toContain('<!--$?-->');
      expect(doc).toMatch(/<main[^>]*>[\s\S]*<h1[ >][\s\S]*<\/main>/);
    },
  );
});

describe('contato sem JavaScript (spec 007, T2.6)', () => {
  it.each(['/contato', '/en/contact'])(
    '%s traz o formulário e o aviso com o mailto: do conteúdo, sem data-ready',
    async (path) => {
      const { doc } = await build(path);
      const { contact } = await import('../src/content/contact.content');

      expect(doc).toContain('class="contact-fallback"');
      expect(doc).toContain(`href="${contact.email}"`);
      expect(doc).toMatch(/<form[^>]*class="contact-form"/);
      expect(doc).not.toContain('data-ready');
    },
  );
});

describe('sobre, habilidades e experiências viraram seções do currículo (spec 007, T3.1)', () => {
  it('as três páginas saem do pré-render e do hreflang', async () => {
    const paths = PATHS.map((p) => p.path);

    for (const gone of ['/sobre', '/habilidades', '/experiencias', '/en/about', '/en/skills'])
      expect(paths).not.toContain(gone);
    expect(paths).not.toContain('/en/experience');

    const { doc } = await build('/curriculo');

    expect(
      alternates(doc)
        .map(([, href]) => href)
        .join(' '),
    ).not.toMatch(/\/(sobre|habilidades|experiencias|en\/about|en\/skills|en\/experience)\b/);
  });

  it.each(['/curriculo', '/en/resume'])(
    '%s tem os ids que os 301 do netlify.toml pedem',
    async (path) => {
      const { doc } = await build(path);

      for (const id of ['sobre', 'experiencias', 'competencias'])
        expect(doc, id).toContain(`id="${id}"`);
    },
  );
});

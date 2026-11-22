// T2.2 (spec 005, TD-003, TD-013): o pré-render por projeto, o meta de cada página e o servidor de
// teste com o endereço do detalhe. Roda no projeto `unit` (Node).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { projects } from '../src/content/projects.content';
import { headTags } from '../src/data/seoHead';
import { projectMeta } from '../src/data/seo';
import { prerenderPaths, projectPagePaths } from './prerender';
import { serve } from './serveDist.mjs';

describe('projectPagePaths: um endereço por id × idioma, lido do conteúdo', () => {
  it('lista todo id do conteúdo nos dois idiomas e nenhum extra', () => {
    const paths = projectPagePaths().map((p) => p.path);
    const expected = projects.flatMap(({ id }) => [`/projetos/${id}`, `/en/projects/${id}`]);

    expect(paths.sort()).toEqual(expected.sort());
    expect(new Set(paths).size).toBe(projects.length * 2);
    expect(projectPagePaths().every((p) => p.routeId === 'projeto')).toBe(true);
  });

  it('prerenderPaths só os inclui quando pedido, e a rota-padrão nunca entra crua', () => {
    const plain = prerenderPaths().map((p) => p.path);
    const withDetail = prerenderPaths(false, { projectPages: true }).map((p) => p.path);

    expect(plain.some((path) => path.includes(':slug'))).toBe(false);
    expect(withDetail.some((path) => path.includes(':slug'))).toBe(false);
    expect(withDetail).toHaveLength(plain.length + projects.length * 2);
    expect(withDetail).toContain('/projetos/ecoshop');
    expect(withDetail).toContain('/en/projects/ecoshop');
  });
});

describe('projectMeta', () => {
  it.each([
    ['pt', 'EcoShop', 'Uma frase.', 'EcoShop: projeto | Duda Brito', 'Uma frase.'],
    ['en', 'EcoShop', 'A sentence.', 'EcoShop: project | Duda Brito', 'A sentence.'],
  ] as const)('%s com frase', (lang, name, summary, title, description) => {
    expect(projectMeta(name, lang, summary)).toEqual({ title, description });
  });

  it.each(['pt', 'en'] as const)('%s sem frase usa a descrição da rota-padrão', (lang) => {
    const meta = projectMeta('EcoShop', lang);

    expect(meta.description.length).toBeGreaterThan(20);
    expect(projectMeta('EcoShop', lang, '   ').description).toBe(meta.description);
  });
});

describe('head do detalhe', () => {
  const attr = (tags: ReturnType<typeof headTags>['tags'], rel: string, hreflang?: string) =>
    tags.find(
      (t) => t.attrs.rel === rel && (hreflang === undefined || t.attrs.hreflang === hreflang),
    )?.attrs.href;

  it('título com o nome do projeto, canonical por idioma e hreflang recíproco com o slug', () => {
    const pt = headTags('projeto', 'pt', 'ecoshop');
    const en = headTags('projeto', 'en', 'ecoshop');
    const name = projects.find((p) => p.id === 'ecoshop')!.name;

    expect(pt.title).toBe(`${name.pt}: projeto | Duda Brito`);
    expect(en.title).toBe(`${name.en}: project | Duda Brito`);
    expect(attr(pt.tags, 'canonical')).toMatch(/\/projetos\/ecoshop$/);
    expect(attr(en.tags, 'canonical')).toMatch(/\/en\/projects\/ecoshop$/);
    expect(attr(pt.tags, 'alternate', 'en')).toBe(attr(en.tags, 'canonical'));
    expect(attr(en.tags, 'alternate', 'pt-BR')).toBe(attr(pt.tags, 'canonical'));
    expect(attr(pt.tags, 'alternate', 'x-default')).toBe(attr(pt.tags, 'canonical'));
  });

  it('nenhum endereço guarda o texto :slug', () => {
    const serialized = JSON.stringify(headTags('projeto', 'pt', 'ecoshop'));

    expect(serialized).not.toContain(':slug');
  });

  it('slug desconhecido cai no meta da rota-padrão, sem inventar nome', () => {
    expect(headTags('projeto', 'pt', 'nao-existe').title).toBe('Projeto | Duda Brito');
  });
});

describe('serveDist com o detalhe do projeto', () => {
  const root = mkdtempSync(join(tmpdir(), 'servedist-proj-'));
  const files: Record<string, string> = {
    'projetos/ecoshop.html': 'ECOSHOP',
    'en/projects/ecoshop.html': 'ECOSHOP EN',
    '404.html': 'NAO ACHEI',
    'en/404.html': 'NOT FOUND',
  };

  for (const [file, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), body);
  }

  const server = serve(root, 0, readFileSync('netlify.toml', 'utf8'));
  const get = async (path: string) =>
    fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}${path}`, {
      redirect: 'manual',
    });

  beforeAll(
    () => new Promise<void>((done) => (server.listening ? done() : server.once('listening', done))),
  );
  afterAll(() => {
    server.close();
    rmSync(root, { recursive: true, force: true });
  });

  it('serve os dois idiomas do id válido com 200', async () => {
    const pt = await get('/projetos/ecoshop');
    const en = await get('/en/projects/ecoshop');

    expect([pt.status, await pt.text()]).toEqual([200, 'ECOSHOP']);
    expect([en.status, await en.text()]).toEqual([200, 'ECOSHOP EN']);
  });

  it('id desconhecido e id com maiúscula dão 404 no idioma do endereço', async () => {
    const unknown = await get('/projetos/nao-existe');
    const upper = await get('/projetos/Ecoshop');
    const unknownEn = await get('/en/projects/nao-existe');

    expect([unknown.status, await unknown.text()]).toEqual([404, 'NAO ACHEI']);
    expect(upper.status).toBe(404);
    expect([unknownEn.status, await unknownEn.text()]).toEqual([404, 'NOT FOUND']);
  });
});

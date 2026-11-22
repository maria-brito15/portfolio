// Rota-padrão `projeto` (spec 005, T2.1, TD-003, V-03).
import { routeTableProblems } from '../content/schema/route';
import { suggestRoutes } from './suggestRoutes';
import {
  crumbsFor,
  directories,
  equivalentPath,
  findDirectory,
  findPageByPath,
  legacyHashes,
  pathInLang,
  routeById,
  routes,
  slugFromPath,
} from './routes';

const route = () => routeById('projeto')!;

describe('rota-padrão `projeto`', () => {
  it('existe, é oculta, é padrão, filha de projetos e está fora do menu', () => {
    expect(route()).toMatchObject({
      id: 'projeto',
      path: '/projetos/:slug',
      enPath: '/en/projects/:slug',
      hidden: true,
      pattern: true,
      parent: 'projetos',
    });
    expect(route().menu).toBeUndefined();
    expect(routes.filter((r) => r.pattern).map((r) => r.id)).toEqual(['projeto']);
  });

  it('a tabela segue válida: caminhos únicos e sem colisão', () => {
    expect(routeTableProblems(routes)).toEqual([]);
  });

  it('casa um segmento [a-z0-9-] nos dois idiomas e devolve o slug', () => {
    expect(findPageByPath('/projetos/ecoshop')?.id).toBe('projeto');
    expect(findPageByPath('/en/projects/ecoshop')?.id).toBe('projeto');
    expect(findPageByPath('/projetos/file-name-standardizer/')?.id).toBe('projeto');
    expect(slugFromPath('/en/projects/ecoshop')).toBe('ecoshop');
    expect(slugFromPath('/projetos/ecoshop')).toBe('ecoshop');
  });

  it.each([
    '/projetos/EcoShop',
    '/projetos/eco_shop',
    '/projetos/a/b',
    '/projetos/',
    '/en/projects/EcoShop',
    '/projetos/:slug',
    '/projetos/%20',
    '/projetos/-x',
  ])('%s não casa a rota-padrão', (path) => {
    expect(findPageByPath(path)?.id).not.toBe('projeto');
  });

  it('as rotas exatas continuam na frente: /projetos é o catálogo', () => {
    expect(findPageByPath('/projetos')?.id).toBe('projetos');
    expect(findPageByPath('/en/projects')?.id).toBe('projetos');
    expect(findPageByPath('/estudos-de-caso/whatsapp-dispatcher')?.id).toBe('whatsapp-dispatcher');
  });

  it('equivalentPath mantém o slug entre PT e EN, nos dois sentidos', () => {
    expect(equivalentPath(route(), 'en', 'ecoshop')).toBe('/en/projects/ecoshop');
    expect(equivalentPath(route(), 'pt', 'ecoshop')).toBe('/projetos/ecoshop');
    expect(pathInLang('/projetos/ecoshop', 'en')).toBe('/en/projects/ecoshop');
    expect(pathInLang('/en/projects/ecoshop', 'pt')).toBe('/projetos/ecoshop');
    expect(pathInLang('/projetos/ecoshop/', 'en')).toBe('/en/projects/ecoshop');
  });

  it('cada consumidor da tabela pula a rota-padrão', () => {
    // menu e sugestões da 404
    expect(routes.filter((r) => r.menu).map((r) => r.id)).not.toContain('projeto');
    expect(suggestRoutes('/projetos/ecoshop', 'pt').map((r) => r.id)).not.toContain('projeto');
    // terminal: ls / cd
    expect(directories.map((d) => d.id)).not.toContain('projeto');
    expect(findDirectory('projeto')).toBeUndefined();
    expect(findDirectory(':slug')).toBeUndefined();
    // links antigos (/#projetos): só os 5 ids fixos
    expect(Object.values(legacyHashes)).not.toContain('/projetos/:slug');
    // breadcrumb: a rota tem pai e segmento nos dois idiomas
    expect(crumbsFor(route(), 'pt').map((c) => c.label)).toEqual(['projetos', 'projeto']);
  });
});

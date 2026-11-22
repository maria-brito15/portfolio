import { readFileSync } from 'node:fs';
import { makeExampleRubric } from '../content/__fixtures__/catalog.fixture';
import type { ContentProject } from '../content/schema/project';
import { joinCatalog, textOf } from './projectView';

const loc = (pt: string, en = pt) => ({ pt, en });
// Projetos de EXEMPLO (não é conteúdo real).
const project = (id: string, over: Partial<ContentProject> = {}): ContentProject => ({
  id,
  name: loc(id.toUpperCase()),
  start: { year: 2025, month: 3 },
  stack: [{ id: 'react', label: loc('React') }],
  images: [],
  description: loc('Descrição'),
  ...over,
});
const rubric = makeExampleRubric(4);

describe('joinCatalog', () => {
  it('junta projeto, entrada e nota; preserva a ordem declarada e o índice', () => {
    const projects = [project('a'), project('b'), project('c')];
    const entries = [
      { id: 'c' },
      {
        id: 'a',
        summary: loc('Frase.', 'Sentence.'),
        role: loc('Papel', 'Role'),
        demo: 'https://exemplo.invalid',
        scores: { 'criterio-1': 4, 'criterio-2': 4.5, 'criterio-3': 4, 'criterio-4': 5 },
      },
      { id: 'b' },
    ];
    const view = joinCatalog(projects, entries, rubric);

    expect(view.map((p) => [p.id, p.index])).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
    expect(view[0]!.summary).toEqual(loc('Frase.', 'Sentence.'));
    expect(view[0]!.demo).toBe('https://exemplo.invalid');
    expect(view[0]!.score).toMatchObject({ state: 'complete', centis: 438, halfStars: 9 });
  });

  it('entrada sem `scores` é "none"; parcial é "partial"', () => {
    const view = joinCatalog(
      [project('a'), project('b')],
      [{ id: 'a' }, { id: 'b', scores: { 'criterio-1': 5 } }],
      rubric,
    );

    expect(view[0]!.score).toMatchObject({ state: 'none', rated: 0, total: 4 });
    expect(view[1]!.score).toMatchObject({ state: 'partial', rated: 1, total: 4 });
  });

  it('campo opcional ausente fica ausente (a chave nem existe), nunca string vazia', () => {
    const [only] = joinCatalog([project('a')], [{ id: 'a' }], rubric);

    for (const key of [
      'summary',
      'role',
      'team',
      'status',
      'demo',
      'scores',
      'repo',
      'caseStudy',
      'badge',
      'dateLabel',
      'versions',
    ]) {
      expect(only, key).not.toHaveProperty(key);
    }
  });

  it('carrega os campos da 003 (repo, caso, selo, versões, imagens, rótulo de data)', () => {
    const full = project('a', {
      repo: 'https://github.com/exemplo/exemplo',
      caseStudy: '/estudos-de-caso/exemplo',
      badge: loc('Selo'),
      dateLabel: loc('mar/2025'),
      images: [{ path: '/cases/a/1.jpeg', alt: loc('Tela'), width: 10, height: 10 }],
      versions: [
        {
          label: 'v1',
          date: { year: 2025, month: 5 },
          stack: loc('Java'),
          description: loc('Primeira'),
          points: [loc('Ponto')],
        },
      ],
    });
    const [view] = joinCatalog([full], [{ id: 'a' }], rubric);

    expect(view).toMatchObject({
      repo: 'https://github.com/exemplo/exemplo',
      caseStudy: '/estudos-de-caso/exemplo',
      badge: loc('Selo'),
      dateLabel: loc('mar/2025'),
    });
    expect(view!.images).toHaveLength(1);
    expect(view!.versions).toHaveLength(1);
  });

  it('textOf lê só o idioma pedido e devolve undefined quando ausente', () => {
    expect(textOf(loc('a', 'b'), 'en')).toBe('b');
    expect(textOf(undefined, 'pt')).toBeUndefined();
  });

  it('o navegador não recebe zod: nenhum import de valor de zod ou de schema neste módulo', () => {
    const source = readFileSync('src/catalog/projectView.ts', 'utf8');
    const imports = [...source.matchAll(/^import\s+(?!type\b)[^;]*from\s*'([^']+)'/gm)].map(
      (m) => m[1],
    );

    // Só dados (os arquivos de conteúdo importam apenas tipos) e a conta da nota; nada de zod nem de schema.
    expect(imports).toEqual([
      '../content/projectCatalog.content',
      '../content/projects.content',
      '../content/rubric.content',
      './score',
    ]);
  });
});

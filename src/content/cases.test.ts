// Spec 006, T2.3 (FR-006, FR-008, V-08): o caso, o projeto e a rota contam a mesma história.
import { routes } from '../data/routes';
import {
  CASE_PATH_PREFIX,
  caseByProject,
  caseByRoute,
  caseConsistencyProblems,
  missingAnchors,
  cases,
  type ConsistencyInput,
} from './cases';
import { projects } from './projects.content';

const real: ConsistencyInput = { cases, projects, routes };

// Dados de TESTE, inventados só aqui (nunca conteúdo da Duda).
const withCase = (extra: Partial<ConsistencyInput> = {}): ConsistencyInput => ({
  cases: [{ id: 'c1', route: 'c1', project: 'p1' }],
  projects: [{ id: 'p1', caseStudy: '/estudos-de-caso/c1' }],
  routes: [{ id: 'c1', path: '/estudos-de-caso/c1' }],
  ...extra,
});

describe('leitura dos casos (T2.3)', () => {
  it('o conteúdo real é consistente: projeto, rota e caseStudy', () => {
    expect(caseConsistencyProblems(real)).toEqual([]);
  });

  it('caseByRoute e caseByProject acham o caso; projeto sem caso devolve undefined (EC-04)', () => {
    expect(caseByRoute('whatsapp-dispatcher')?.project).toBe('whatsapp-dispatcher');
    expect(caseByProject('whatsapp-dispatcher')?.route).toBe('whatsapp-dispatcher');
    expect(caseByRoute('inexistente')).toBeUndefined();

    const semCaso = projects.find((project) => project.caseStudy === undefined);

    expect(semCaso).toBeDefined();
    expect(caseByProject(semCaso!.id)).toBeUndefined();
  });

  it('a rota do caso em routes.ts continua a de hoje (decisão 3: endereços mantidos)', () => {
    const route = routes.find((entry) => entry.id === 'whatsapp-dispatcher')!;

    expect(route.path).toBe('/estudos-de-caso/whatsapp-dispatcher');
    expect(route.enPath).toBe('/en/case-studies/whatsapp-dispatcher');
    expect(projects.find((p) => p.id === 'whatsapp-dispatcher')?.caseStudy).toBe(route.path);
  });

  it('o exemplo mínimo é consistente', () => {
    expect(caseConsistencyProblems(withCase())).toEqual([]);
  });

  it('EC-03: projeto inexistente falha nomeando o caso e o projeto', () => {
    expect(
      caseConsistencyProblems(
        withCase({ cases: [{ id: 'c1', route: 'c1', project: 'xyz' }], projects: [] }),
      ),
    ).toEqual(['caso "c1": o projeto "xyz" não existe']);
  });

  it('EC-04: projeto sem caso é válido (sem `caseStudy` e sem caso)', () => {
    expect(caseConsistencyProblems(withCase({ projects: [{ id: 'p1' }, { id: 'p2' }] }))).toEqual(
      [],
    );
  });

  it('EC-05: `caseStudy` divergente falha nomeando projeto e caso', () => {
    expect(
      caseConsistencyProblems(
        withCase({ projects: [{ id: 'p1', caseStudy: '/estudos-de-caso/outro' }] }),
      ),
    ).toEqual([
      'caso "c1": o projeto "p1" aponta para "/estudos-de-caso/outro", mas o caso vive em "/estudos-de-caso/c1"',
      'o projeto "p1" aponta para "/estudos-de-caso/outro", que não tem caso',
    ]);
  });

  it('rota inexistente em routes.ts e rota de caso sem caso falham', () => {
    expect(caseConsistencyProblems(withCase({ routes: [] }))).toEqual([
      'caso "c1": a rota "c1" não existe em src/data/routes.ts',
      'o projeto "p1" aponta para "/estudos-de-caso/c1", que não tem caso',
    ]);
    expect(
      caseConsistencyProblems(
        withCase({
          routes: [
            { id: 'c1', path: '/estudos-de-caso/c1' },
            { id: 'c2', path: `${CASE_PATH_PREFIX}c2` },
          ],
        }),
      ),
    ).toEqual(['a rota "c2" (/estudos-de-caso/c2) é de estudo de caso e não tem caso']);
  });

  it('EC-12: `id` ou `route` repetido entre dois casos falha', () => {
    const dup = withCase({
      cases: [
        { id: 'c1', route: 'c1', project: 'p1' },
        { id: 'c1', route: 'c1', project: 'p1' },
      ],
    });

    expect(caseConsistencyProblems(dup)).toEqual([
      'caso "c1": id "c1" repetido (já usado pelo caso 0)',
      'caso "c1": route "c1" repetido (já usado pelo caso 0)',
    ]);
  });

  it('projeto que aponta para o caso de outro projeto falha', () => {
    expect(
      caseConsistencyProblems(
        withCase({
          projects: [
            { id: 'p1', caseStudy: '/estudos-de-caso/c1' },
            { id: 'p2', caseStudy: '/estudos-de-caso/c1' },
          ],
        }),
      ),
    ).toEqual(['o projeto "p2" aponta para o caso "c1", que pertence ao projeto "p1"']);
  });
});

describe('o caso real migrado (T3.2)', () => {
  const kase = cases[0]!;
  const blocks = kase.sections.flatMap((section) => section.blocks);
  const count = (kind: string) => blocks.filter((block) => block.kind === kind).length;

  it('tem 14 seções com os papéis de §5.1, 3 itens de escopo e 4 decisões', () => {
    expect(kase.sections).toHaveLength(14);
    expect(kase.scope).toHaveLength(3);
    expect(kase.decisions).toHaveLength(4);
    expect(kase.sections.map((s) => s.role)).toEqual([
      'context',
      ...Array(10).fill('body'),
      'decisions',
      'outcome',
      'glossary',
    ]);
  });

  it('o índice tem 14 rótulos (`tocLabel`) e as âncoras PT e EN de hoje', () => {
    expect(kase.sections.map((s) => s.tocLabel.pt)).toEqual([
      'Contexto e Escopo',
      'O Problema Real',
      'Linguagem do Domínio',
      'Campanha vs. Fluxo',
      'Como uma Execução se Comporta',
      'Separação em Camadas',
      'Processamento Assíncrono',
      'Os Três Workers',
      'Idempotência e Entrega',
      'Redis: Cache e Lock',
      'Persistência e Auditoria',
      'Trade-offs Assumidos',
      'Rumo à Produção Real',
      'Glossário',
    ]);
    expect(kase.sections[0]!.id).toEqual({ pt: 'contexto', en: 'context' });
    expect(kase.sections[13]!.id).toEqual({ pt: 'glossario', en: 'glossary' });
  });

  it('conta os blocos do caso antigo: 3 h3, 14 "em termos técnicos", 2 destaques, 2 exemplos, 2 tabelas de termos', () => {
    expect(count('h3')).toBe(3);
    expect(count('tech')).toBe(14);
    expect(count('callout')).toBe(2);
    expect(count('example')).toBe(2);
    expect(count('terms')).toBe(2);
    expect(count('list')).toBe(2);
    // as 3 tabelas do código antigo: 2 de termos + a de decisões (que vem de `decisions`)
    expect(count('terms') + 1).toBe(3);
  });

  it('cada decisão tem ganho e custo, em PT e EN', () => {
    for (const decision of kase.decisions) {
      for (const field of [decision.decision, decision.gain, decision.cost]) {
        expect(field.pt.trim()).not.toBe('');
        expect(field.en.trim()).not.toBe('');
      }
    }
  });

  it('nenhum marcador [entre colchetes] fora de trechos de código, nem texto de exemplo', () => {
    const strings: string[] = [];
    const walk = (value: unknown, key = '') => {
      if (typeof value === 'string') {
        if (key !== 'code') strings.push(value);
      } else if (Array.isArray(value)) {
        value.forEach((item) => walk(item, key));
      } else if (typeof value === 'object' && value !== null) {
        for (const [k, item] of Object.entries(value)) walk(item, k);
      }
    };

    walk(kase);
    expect(strings.length).toBeGreaterThan(500);
    expect(strings.filter((text) => /\[[^\]]+\]/.test(text))).toEqual([]);
    // TODO só em maiúsculas: "todo" é palavra comum em português (mesma regra do guarda da 001).
    expect(strings.filter((text) => /lorem ipsum|\bTBD\b|\bFIXME\b/i.test(text))).toEqual([]);
    expect(strings.filter((text) => /\bTODO\b/.test(text))).toEqual([]);
  });

  it('âncora para seção inexistente é acusada, por idioma (tabela "Validação")', () => {
    expect(missingAnchors(kase, 'pt', ['#contexto', '#glossario'])).toEqual([]);
    expect(missingAnchors(kase, 'pt', ['#contexto', '#nao-existe'])).toEqual(['#nao-existe']);
    // `#context` é âncora do EN; no PT não existe
    expect(missingAnchors(kase, 'pt', ['#context'])).toEqual(['#context']);
    expect(missingAnchors(kase, 'en', ['#context'])).toEqual([]);
  });
});

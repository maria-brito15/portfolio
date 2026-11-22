// Spec 006, T2.3 (FR-006, FR-008, V-08): o caso, o projeto e a rota contam a mesma história.
import { routes } from '../data/routes';
import {
  CASE_PATH_PREFIX,
  caseByProject,
  caseByRoute,
  caseConsistencyProblems,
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

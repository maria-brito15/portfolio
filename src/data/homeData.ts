// Números e atividade recente da home (spec 004, TD-003, FR-007 a FR-010). Funções puras: tudo
// calculado do conteúdo, nada digitado à mão. Contagem zero é omitida (FR-008), nunca mostrada.
import { groupByYear } from '../catalog/order';
import type { CatalogProject } from '../catalog/projectView';

export type HomeNumberId = 'projects' | 'cases' | 'films' | 'books';

export interface HomeNumber {
  id: HomeNumberId;
  value: number;
}

export function homeNumbers(
  projects: readonly CatalogProject[],
  films: number,
  books: number,
): HomeNumber[] {
  const all: HomeNumber[] = [
    { id: 'projects', value: projects.length },
    { id: 'cases', value: projects.filter((p) => p.caseStudy).length },
    { id: 'films', value: films },
    { id: 'books', value: books },
  ];

  return all.filter((n) => n.value > 0);
}

export interface ActivityItem {
  project: CatalogProject;
  kind: 'project' | 'case';
  /** A ordem deste item em relação a outro do mesmo ano é indeterminada (001, FR-013). */
  indeterminate: boolean;
}

/** Até `limit` projetos, do mais recente ao mais antigo, na mesma ordem do catálogo (005, TD-009). */
export function recentActivity(projects: readonly CatalogProject[], limit = 5): ActivityItem[] {
  return groupByYear(projects)
    .flatMap((group) =>
      group.items.map((project): ActivityItem => ({
        project,
        kind: project.caseStudy ? 'case' : 'project',
        indeterminate: group.indeterminate,
      })),
    )
    .slice(0, limit);
}

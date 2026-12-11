import { equivalentPath, findPageByPath } from '../data/routes';
import type { Lang } from '../types';

// Caminho do estudo de caso de um projeto no idioma da página (spec 006): o dado guarda a rota em PT;
// rota que não existe não vira link.
export function caseStudyPath(project: { caseStudy?: string }, lang: Lang): string | undefined {
  if (!project.caseStudy) return undefined;

  const route = findPageByPath(project.caseStudy);

  return route ? equivalentPath(route, lang) : undefined;
}

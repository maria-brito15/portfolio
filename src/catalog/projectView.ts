// Junção do conteúdo do catálogo (spec 005, TD-005, R-004). É o ÚNICO lugar que conhece os nomes de
// campo do projeto da 003 (`name` localizado, `start`, `stack`, `repo`, `caseStudy`, `images`, `badge`,
// `description`, `versions`): se a 003 mudar um nome, só este arquivo e o teste dele mudam.
// Função pura e sem zod: os tipos vêm por `import type`, que some no build.
import type { Lang, Localized, ProjectDate } from '../types';
import type { ContentCatalogEntry } from '../content/schema/projectCatalog';
import type { ContentProject, ContentProjectVersion } from '../content/schema/project';
import type { ContentRubric } from '../content/schema/rubric';
import type { ContentImage } from '../content/schema/image';
import { projectCatalog } from '../content/projectCatalog.content';
import { projects } from '../content/projects.content';
import { rubric } from '../content/rubric.content';
import { projectScore, type ProjectScore } from './score';

export interface CatalogProject {
  id: string;
  /** Posição na ordem DECLARADA do conteúdo (define o tom da capa, TD-008). */
  index: number;
  name: Localized;
  /** Ausente quando o projeto não tem data (spec 017). */
  start?: ProjectDate;
  dateLabel?: Localized;
  stack: { id: string; label: Localized }[];
  repo?: string;
  caseStudy?: string;
  images: ContentImage[];
  badge?: Localized;
  description: Localized;
  highlights?: Localized[];
  versions?: ContentProjectVersion[];
  // Da entrada do catálogo (ausente continua ausente: nunca string vazia).
  summary?: Localized;
  role?: Localized;
  team?: Localized;
  status?: Localized;
  demo?: string;
  scores?: Partial<Record<string, number>>;
  score: ProjectScore;
}

/** Junta cada projeto (003) com a sua entrada (005) e a nota calculada pela rubrica. */
export function joinCatalog(
  projects: readonly ContentProject[],
  entries: readonly ContentCatalogEntry[],
  rubric: ContentRubric,
): CatalogProject[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  return projects.map((project, index): CatalogProject => {
    const entry = byId.get(project.id);

    return {
      id: project.id,
      index,
      name: project.name,
      ...(project.start ? { start: project.start } : {}),
      ...(project.dateLabel ? { dateLabel: project.dateLabel } : {}),
      stack: project.stack,
      ...(project.repo ? { repo: project.repo } : {}),
      ...(project.caseStudy ? { caseStudy: project.caseStudy } : {}),
      images: project.images,
      ...(project.badge ? { badge: project.badge } : {}),
      description: project.description,
      ...(project.highlights ? { highlights: project.highlights } : {}),
      ...(project.versions ? { versions: project.versions } : {}),
      ...(entry?.summary ? { summary: entry.summary } : {}),
      ...(entry?.role ? { role: entry.role } : {}),
      ...(entry?.team ? { team: entry.team } : {}),
      ...(entry?.status ? { status: entry.status } : {}),
      ...(entry?.demo ? { demo: entry.demo } : {}),
      ...(entry?.scores ? { scores: entry.scores } : {}),
      score: projectScore(entry?.scores, rubric.criteria),
    };
  });
}

/** Texto de um campo localizado opcional no idioma da página; ausente continua ausente. */
export const textOf = (value: Localized | undefined, lang: Lang): string | undefined =>
  value?.[lang];

/** O catálogo real: o conteúdo da 003 junto com a entrada e a rubrica da 005. */
export const catalogProjects = (): CatalogProject[] =>
  joinCatalog(projects, projectCatalog, rubric);

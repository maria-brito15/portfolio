import type { ContentAcademics } from '../content/schema/academics';
import type { ContentExperienceGroup } from '../content/schema/experience';
import type { ContentProject } from '../content/schema/project';
import type { Lang, ProjectDate } from '../types';

// "O que fiz em cada ano" do acadêmico (spec 007, FR-004), calculado do conteúdo da 003: cada ano lista
// as referências `{ kind, id }` de `academics.years` resolvidas contra projetos e experiências. Puro:
// recebe os dados. Ano do mais recente ao mais antigo; dentro do ano, o mês mais recente primeiro e o
// item sem mês por último, mantendo a ordem declarada nos empates (nunca se inventa um mês).
export interface YearActivity {
  key: string;
  date: ProjectDate;
  /** Período como o conteúdo o mostra (rótulo da experiência, ou data do projeto). */
  period: string;
  title: string;
  detail?: string;
  /** `project` ou o id do grupo de experiências (`academic`, `learning`...). */
  kind: string;
  /** Título do grupo de experiências no idioma (o tipo em texto); ausente em projeto. */
  kindLabel?: string;
  /** Id do projeto, para o link de detalhe. */
  projectId?: string;
}

export interface YearActivities {
  year: number;
  rows: YearActivity[];
}

export interface ActivitySources {
  projects: readonly ContentProject[];
  experienceGroups: readonly ContentExperienceGroup[];
}

// `MM/AAAA` quando o mês foi confirmado, só o ano quando não: o mesmo formato dos rótulos de período das
// experiências na mesma tabela (nunca se supõe um mês).
const numericDate = (date: ProjectDate) =>
  date.month === undefined
    ? String(date.year)
    : `${String(date.month).padStart(2, '0')}/${date.year}`;

function rowFor(
  entry: { kind: string; id: string },
  lang: Lang,
  { projects, experienceGroups }: ActivitySources,
): YearActivity | null {
  if (entry.kind === 'project') {
    const project = projects.find((candidate) => candidate.id === entry.id);

    if (!project) return null;

    return {
      key: project.id,
      date: project.start,
      period: project.dateLabel ? project.dateLabel[lang] : numericDate(project.start),
      title: project.name[lang],
      detail: project.badge?.[lang],
      kind: 'project',
      projectId: project.id,
    };
  }

  for (const group of experienceGroups) {
    const item = group.items.find((candidate) => candidate.id === entry.id);

    if (!item) continue;

    return {
      key: item.id,
      date: item.period.start,
      period: item.period.label[lang],
      title: item.role[lang],
      detail: item.org[lang],
      kind: group.id as string,
      kindLabel: group.title[lang],
    };
  }

  return null;
}

// Mês mais recente primeiro; sem mês, depois dos que têm mês. `sort` é estável: empate mantém a ordem declarada.
const byMonthDesc = (a: YearActivity, b: YearActivity) => (b.date.month ?? 0) - (a.date.month ?? 0);

export function yearActivities(
  years: ContentAcademics['years'],
  sources: ActivitySources,
  lang: Lang,
): YearActivities[] {
  return [...years]
    .sort((a, b) => b.year - a.year)
    .map(({ year, items }) => ({
      year,
      rows: items
        .flatMap((entry) => {
          const row = rowFor({ kind: entry.kind, id: entry.id as string }, lang, sources);

          return row ? [row] : [];
        })
        .sort(byMonthDesc),
    }));
}

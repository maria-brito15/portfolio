import type { Academics, Course } from '../data/academics';
import type { ExperienceGroup } from '../data/experiences';
import type { Project } from '../data/projects';
import type { ContentAcademics } from '../content/schema/academics';
import type { ContentExperienceGroup } from '../content/schema/experience';
import type { ContentProject } from '../content/schema/project';
import type { Lang, Localized, ProjectDate } from '../types';
import { formatProjectDate, parsePeriodStart, projectPeriod, sortByDateDesc } from './projectDate';

// Cálculos da página Acadêmico.

// Carga horária cursada (disciplinas com nota) sobre a total, e média simples
// das notas já lançadas. Disciplinas sem nota (`grade: null`) não entram na média.
export function summarizeSemester(courses: Pick<Course, 'hours' | 'grade'>[]) {
  const total = courses.reduce((sum, c) => sum + (c.hours ?? 0), 0);
  const graded = courses.filter(
    (c): c is Pick<Course, 'hours'> & { grade: number } => typeof c.grade === 'number',
  );
  const done = graded.reduce((sum, c) => sum + (c.hours ?? 0), 0);
  const average = graded.length
    ? Math.round((graded.reduce((sum, c) => sum + c.grade, 0) / graded.length) * 10) / 10
    : null;

  return { done, total, average };
}

// Média do semestre (FR-004, TD-008): soma das notas lançadas ÷ quantidade de
// notas lançadas, uma casa, meia para cima, sobre inteiros (soma*10/quantidade)
// para não depender de ponto flutuante. Sem nota lançada devolve `null`, nunca 0.
// Disciplina sem nota fica fora da média. Nenhuma média vive em conteúdo.
export function semesterAverage(courses: { grade?: number | null }[]): number | null {
  const grades = courses
    .map((c) => c.grade)
    .filter((g): g is number => typeof g === 'number' && Number.isFinite(g));

  if (!grades.length) return null;

  const sum = grades.reduce((a, g) => a + g, 0);
  const tenths = Math.floor((sum * 10 * 2 + grades.length) / (grades.length * 2));

  return tenths / 10;
}

const pickText = (value: string | Localized, lang: Lang) =>
  typeof value === 'string' ? value : value[lang];

// Linha de atividade (projeto ou experiência) já com a data estruturada
// `{ year, month? }`: projetos usam `date`; experiências, o início de `period.pt`.
// `kind` é "project" ou o id do grupo de experiências ("academic", "learning"…).
export interface ActivityRow {
  key: string;
  date: ProjectDate;
  period: string;
  title: string;
  detail?: string;
  kind: string;
  to?: string;
}

// Período para colunas estreitas (atividades por ano, no terminal): texto livre
// e longo (ex. "2º semestre de 2026 – em andamento") não cabe nelas, então vira
// só a data; `row.period` completo continua disponível para a página própria.
export function terseActivityPeriod(row: Pick<ActivityRow, 'date' | 'period'>) {
  return row.period.length > 10 ? formatProjectDate(row.date) : row.period;
}

export interface ActivitySources {
  projects: Project[];
  experienceGroups: ExperienceGroup[];
}

function activityRow(
  entry: { kind: string; id: string },
  lang: Lang,
  { projects, experienceGroups }: ActivitySources,
): ActivityRow | null {
  if (entry.kind === 'project') {
    const p = projects.find((x) => x.id === entry.id);

    if (!p) return null;

    return {
      key: p.id,
      date: p.date,
      period: projectPeriod(p, lang),
      title: p.name,
      detail: p[lang].badge,
      kind: 'project',
      to: '/projetos',
    };
  }
  for (const group of experienceGroups) {
    const item = group.items.find((i) => i.id === entry.id);
    const date = item && parsePeriodStart(item.period.pt);

    if (!item || !date) continue;

    return {
      key: item.id,
      date,
      period: item.period[lang],
      title: item.role[lang],
      detail: pickText(item.org, lang),
      kind: group.id,
    };
  }

  return null;
}

// Atividades por ano: anos do mais recente ao mais antigo e, dentro de cada
// ano, itens do mais recente ao mais antigo (sem mês, depois dos que têm mês).
export function activitiesByYear(academics: Academics, sources: ActivitySources, lang: Lang) {
  return [...academics.years]
    .sort((a, b) => b.year - a.year)
    .map(({ year, items }) => ({
      year,
      rows: sortByDateDesc(
        items.map((e) => activityRow(e, lang, sources)).filter((r): r is ActivityRow => r !== null),
      ),
    }));
}

// Semestres do mais recente ao mais antigo, pelo rótulo "MM/AAAA".
export function semestersDesc<S extends { label: Localized }>(semesters: S[]) {
  return sortByDateDesc(
    semesters.map((s) => ({ ...s, date: parsePeriodStart(s.label.pt) ?? { year: 0 } })),
  );
}

// Atividades por ano lendo o conteúdo da 003 (spec 007, T2.3): mesma regra de `activitiesByYear`, sobre os
// tipos de `src/content`. Só tipos são importados aqui; quem passa o conteúdo é a página. Referência que
// não existe é descartada (o teste de referências da 003 já a reprova no conteúdo).
export interface ContentActivitySources {
  projects: ContentProject[];
  experienceGroups: ContentExperienceGroup[];
}

function contentActivityRow(
  entry: { kind: string; id: string },
  lang: Lang,
  { projects, experienceGroups }: ContentActivitySources,
): ActivityRow | null {
  if (entry.kind === 'project') {
    const p = projects.find((x) => x.id === entry.id);

    // Spec 017: a lista por ano exige data; projeto sem data não entra (nenhum ano presumido).
    if (!p || !p.start) return null;

    return {
      key: p.id,
      date: p.start,
      period: p.dateLabel?.[lang] ?? formatProjectDate(p.start),
      title: p.name[lang],
      detail: p.badge?.[lang],
      kind: 'project',
      to: '/projetos',
    };
  }
  for (const group of experienceGroups) {
    const item = group.items.find((i) => i.id === entry.id);

    if (!item) continue;

    return {
      key: item.id,
      date: item.period.start,
      period: item.period.label[lang],
      title: item.role[lang],
      detail: item.org[lang],
      kind: group.id,
    };
  }

  return null;
}

export function contentActivitiesByYear(
  academics: Pick<ContentAcademics, 'years'>,
  sources: ContentActivitySources,
  lang: Lang,
) {
  return [...academics.years]
    .sort((a, b) => b.year - a.year)
    .map(({ year, items }) => ({
      year,
      rows: sortByDateDesc(
        items
          .map((e) => contentActivityRow(e, lang, sources))
          .filter((r): r is ActivityRow => r !== null),
      ),
    }));
}

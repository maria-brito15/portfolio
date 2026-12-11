// Único adaptador de conteúdo do terminal (009, TD-008, FR-006). Só este arquivo de `src/terminal/`
// importa `src/content/` e a tabela de rotas. Funções puras por idioma: devolvem dados tipados, sem
// texto de interface (rótulos como "previsão" ou "Para ver os detalhes" são do `ui.terminal`, T1.4).
// Campo ausente no conteúdo não aparece: nada é preenchido por suposição.
import { academics } from '../content/academics.content';
import { contact } from '../content/contact.content';
import { compareDates, formatDate } from '../content/dates';
import { pick } from '../content/pick';
import { projects } from '../content/projects.content';
import { resume } from '../content/resume.content';
import { pathInLang, routeById, routes } from '../data/routes';
import { ui } from '../i18n/ui';
import type { Lang } from '../types';

export interface ProjectLine {
  id: string;
  /** `2025` sem mês confirmado; `mar/2025` com mês confirmado (FR-013 da 001); `sem data` (017). */
  date: string;
  name: string;
}

export interface ProgramSummary {
  degree: string;
  institution: string;
  /** `2026–2029`. */
  period: string;
  /** O período termina numa previsão (`expected` no conteúdo). */
  expected: boolean;
  /** O programa tem semestre em andamento (`inProgress` no conteúdo). */
  current: boolean;
}

export interface ResumeSummary {
  /** Primeira frase do primeiro parágrafo do resumo do currículo. */
  about: string;
  /** Curso com semestre em andamento; ausente se nenhum está marcado. */
  currentProgram?: string;
  /** Quantidade de áreas de competência do currículo. */
  skillAreaCount: number;
}

export interface Channel {
  /** Nome próprio do canal (não é texto de interface traduzível). */
  key: string;
  value: string;
  href: string;
}

export interface MenuRoute {
  id: string;
  label: string;
  desc?: string;
  href: string;
}

// Primeira frase: até o primeiro ponto final seguido de espaço (ou o texto todo).
function firstSentence(text: string): string {
  const match = /^.*?[.!?](?=\s|$)/s.exec(text.trim());

  return (match ? match[0] : text).trim();
}

function programSummaries(lang: Lang): ProgramSummary[] {
  const currentIds = new Set(
    academics.semesters.filter((s) => s.inProgress === true).map((s) => s.program),
  );

  // Mesma ordem da página do currículo: o programa mais recente primeiro.
  return [...academics.programs].reverse().map((program) => ({
    degree: pick(program.degree, lang),
    institution: program.institution,
    period: `${program.start}–${program.end}`,
    expected: program.expected === true,
    current: currentIds.has(program.id),
  }));
}

/** Nome e cargo em uma linha (`whoami`). */
export function profileLine(lang: Lang): string {
  return `${resume.name} · ${pick(resume.headline, lang)}`;
}

/** Um item por projeto do conteúdo, mais recente primeiro; a ordem do conteúdo vale quando indeterminada. */
export function projectLines(lang: Lang): ProjectLine[] {
  return projects
    .map((project, index) => ({ project, index }))
    .sort((a, b) => {
      // Spec 017: sem data vai por último, na ordem do conteúdo.
      if (!a.project.start || !b.project.start) {
        if (a.project.start) return -1;
        if (b.project.start) return 1;

        return a.index - b.index;
      }

      const order = compareDates(a.project.start, b.project.start);

      if (order === 'a-antes') return 1;
      if (order === 'b-antes') return -1;

      return a.index - b.index;
    })
    .map(({ project }) => ({
      id: project.id,
      date: project.start ? formatDate(project.start, lang) : ui[lang].terminal.undated,
      name: pick(project.name, lang),
    }));
}

/** Resumo do `curriculo`: primeira frase do sobre, curso atual e contagem de áreas de competência. */
export function resumeSummary(lang: Lang): ResumeSummary {
  const summary = resume.summary[0];
  const current = programSummaries(lang).find((p) => p.current);

  return {
    about: summary ? firstSentence(pick(summary, lang)) : '',
    ...(current ? { currentProgram: current.degree } : {}),
    skillAreaCount: resume.skillAreas.length,
  };
}

/** Resumo do `academico`: curso, instituição e período (ou previsão), sem notas nem disciplinas. */
export function academicSummary(lang: Lang): ProgramSummary[] {
  return programSummaries(lang);
}

function profileValue(url: string): string {
  const { hostname, pathname } = new URL(url);

  return `${hostname.replace(/^www\./, '')}${pathname.replace(/\/$/, '')}`;
}

/** E-mail, GitHub e LinkedIn do conteúdo de contato (`contato`). */
export function contactChannels(): Channel[] {
  return [
    { key: 'E-mail', value: contact.email.replace(/^mailto:/, ''), href: contact.email },
    { key: 'GitHub', value: profileValue(contact.github), href: contact.github },
    { key: 'LinkedIn', value: profileValue(contact.linkedin), href: contact.linkedin },
  ];
}

/** Endereço da página no idioma, lido da tabela de rotas (nunca escrito à mão). */
export function pageHref(routeId: string, lang: Lang): string {
  const route = routeById(routeId);

  if (!route) throw new Error(`rota inexistente na tabela: ${routeId}`);

  return pathInLang(route.path, lang);
}

/** Rotas do menu por `order`, com rótulo, descrição curta (se houver) e link (`ls`). */
export function menuRoutes(lang: Lang): MenuRoute[] {
  return routes
    .filter((route) => route.menu === true && !route.pattern)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((route) => ({
      id: route.id,
      label: pick(route.label, lang),
      ...(route.desc ? { desc: pick(route.desc, lang) } : {}),
      href: pathInLang(route.path, lang),
    }));
}

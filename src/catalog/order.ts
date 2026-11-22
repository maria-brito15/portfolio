// Ordem por ano e ordem indeterminada (spec 005, TD-009, FR-001, FR-002). Puro e sem zod.
// Ordem total e determinística, igual em toda visita: dentro do ano, primeiro quem tem mês (do mais
// recente ao mais antigo), depois quem não tem, na ordem em que aparecem no conteúdo; empate de mês
// também segue a ordem do conteúdo. Nenhum mês é presumido.
import { compareDates, formatDate } from '../content/dates';
import type { Lang, Localized, ProjectDate } from '../types';

export interface Dated {
  start: ProjectDate;
}

export interface YearGroup<T extends Dated> {
  year: number;
  items: T[];
  /** Algum par do ano tem ordem indeterminada (001, FR-013). Só vale para os itens do grupo. */
  indeterminate: boolean;
}

/** Algum par de itens devolve `indeterminada` em `compareDates`. */
export function hasUndeterminedOrder(items: readonly Dated[]): boolean {
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      if (compareDates(items[i]!.start, items[j]!.start) === 'indeterminada') return true;
    }
  }

  return false;
}

/** Agrupa pelo ano de início, anos decrescentes. Nenhum projeto some. */
export function groupByYear<T extends Dated>(projects: readonly T[]): YearGroup<T>[] {
  const byYear = new Map<number, { item: T; index: number }[]>();

  projects.forEach((item, index) => {
    const list = byYear.get(item.start.year) ?? [];

    list.push({ item, index });
    byYear.set(item.start.year, list);
  });

  return [...byYear.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, entries]) => {
      const ordered = [...entries]
        .sort((a, b) => {
          const monthA = a.item.start.month;
          const monthB = b.item.start.month;

          if (monthA !== undefined && monthB !== undefined && monthA !== monthB) {
            return monthB - monthA;
          }
          if ((monthA === undefined) !== (monthB === undefined))
            return monthA === undefined ? 1 : -1;

          return a.index - b.index;
        })
        .map((entry) => entry.item);

      return { year, items: ordered, indeterminate: hasUndeterminedOrder(ordered) };
    });
}

export interface CardDated extends Dated {
  dateLabel?: Localized;
  versions?: readonly { date: ProjectDate }[];
}

/**
 * Data do cartão: o rótulo do dado, se existir; senão a data (só o ano sem mês). Com `versions`, "início
 * → fim" só quando as duas datas existem no dado e são diferentes.
 */
export function dateText(project: CardDated, lang: Lang): string {
  if (project.dateLabel) return project.dateLabel[lang];

  const start = formatDate(project.start, lang);
  const last = project.versions?.at(-1)?.date;

  if (!last) return start;

  const end = formatDate(last, lang);

  return end === start ? start : `${start} → ${end}`;
}

// Funções puras da prateleira de filmes e livros (008, TD-006, TD-007, TD-008).
// Só leem o que recebem: nenhuma consulta ao relógio, para a página gerada hoje e amanhã ser igual.
import { compareDates } from '../../content/dates';
import type { BookState, ContentBook } from '../../content/schema/book';
import type { ShelfTone } from '../../content/schema/shelf';
import type { ProjectDate } from '../../types';

// Só `import type` dos schemas: valor de `schema/` puxaria o zod para o navegador (003, T5.1). As
// duas listas repetem as dos schemas e o `shelf.test.ts` confere que são iguais.
export const TONES: readonly ShelfTone[] = ['peach', 'lilac', 'mint', 'lemon', 'sky', 'pink'];
export const STATES: readonly BookState[] = ['lendo', 'lido', 'quero-ler', 'abandonado'];

export type DateOf<T> = (item: T) => ProjectDate | undefined;

export interface YearGroup<T> {
  ano: number | 'sem-data';
  itens: T[];
  /** Verdadeiro quando a ordem entre dois itens vizinhos do grupo não é conhecida (001, FR-013). */
  ordemIndeterminada: boolean;
}

/**
 * Agrupa por ano: ano mais recente primeiro, "sem-data" por último. Dentro do grupo, mês maior
 * primeiro, itens sem mês depois, e empate mantém a ordem do arquivo. O grupo "sem-data" mantém a
 * ordem do arquivo e não leva a nota de ordem indeterminada (não há mês a comparar).
 */
export function groupByYear<T>(itens: readonly T[], dateOf: DateOf<T>): YearGroup<T>[] {
  const byYear = new Map<number, { item: T; date: ProjectDate; index: number }[]>();
  const semData: T[] = [];

  itens.forEach((item, index) => {
    const date = dateOf(item);

    if (date === undefined) {
      semData.push(item);

      return;
    }

    const bucket = byYear.get(date.year) ?? [];

    bucket.push({ item, date, index });
    byYear.set(date.year, bucket);
  });

  const groups: YearGroup<T>[] = [...byYear.keys()]
    .sort((a, b) => b - a)
    .map((ano) => {
      const sorted = [...(byYear.get(ano) ?? [])].sort((a, b) => {
        const ma = a.date.month;
        const mb = b.date.month;

        if (ma === undefined && mb === undefined) return a.index - b.index;
        if (ma === undefined) return 1;
        if (mb === undefined) return -1;

        return mb - ma || a.index - b.index;
      });
      const ordemIndeterminada = sorted.some(
        (entry, i) => i > 0 && compareDates(sorted[i - 1].date, entry.date) === 'indeterminada',
      );

      return { ano, itens: sorted.map((entry) => entry.item), ordemIndeterminada };
    });

  if (semData.length > 0) {
    groups.push({ ano: 'sem-data', itens: semData, ordemIndeterminada: false });
  }

  return groups;
}

export interface ShelfTotals {
  total: number;
  comNota: number;
  /** Média simples das notas existentes, sem arredondar; ausente sem nota (nunca 0). */
  media?: number;
  /** Maior ano com data entre os itens (nunca o ano do relógio). */
  anoRecente?: number;
  noAnoRecente: number;
}

export function shelfTotals<T extends { nota?: number }>(
  itens: readonly T[],
  dateOf: DateOf<T>,
): ShelfTotals {
  const notas = itens.flatMap((item) => (item.nota === undefined ? [] : [item.nota]));
  const years = itens.flatMap((item) => {
    const date = dateOf(item);

    return date === undefined ? [] : [date.year];
  });
  const anoRecente = years.length > 0 ? Math.max(...years) : undefined;
  const totals: ShelfTotals = {
    total: itens.length,
    comNota: notas.length,
    noAnoRecente: anoRecente === undefined ? 0 : years.filter((y) => y === anoRecente).length,
  };

  if (notas.length > 0) totals.media = notas.reduce((sum, n) => sum + n, 0) / notas.length;
  if (anoRecente !== undefined) totals.anoRecente = anoRecente;

  return totals;
}

export function bookCounts(
  livros: readonly Pick<ContentBook, 'estado'>[],
): Record<BookState, number> {
  const counts = Object.fromEntries(STATES.map((state) => [state, 0])) as Record<BookState, number>;

  for (const livro of livros) counts[livro.estado] += 1;

  return counts;
}

/** Maior `editadoEm` (`AAAA-MM-DD` ordena como texto) ou `undefined` sem itens. */
export function latestEdit(itens: readonly { editadoEm: string }[]): string | undefined {
  let latest: string | undefined;

  for (const { editadoEm } of itens) {
    if (latest === undefined || editadoEm > latest) latest = editadoEm;
  }

  return latest;
}

/** O `tom` do item se houver; senão um dos 6 por hash estável (FNV-1a) do `slug`, não da posição. */
export function toneFor(slug: string, tom?: ShelfTone): ShelfTone {
  if (tom !== undefined) return tom;

  let hash = 0x811c9dc5;

  for (let i = 0; i < slug.length; i += 1) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  return TONES[hash % TONES.length];
}

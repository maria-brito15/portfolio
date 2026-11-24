// Funções puras que servem à curadoria manual (música e teatro), ao hub e à visão do terminal do
// espaço pessoal. Dono único delas desde a 008 (T3.9); as da prateleira de filmes e livros vivem
// em `shelf.ts`. `formatDay` daqui ("07 de nov.") é outro formato que o de `content/dates.ts`
// ("7 nov 2026"): o da página de teatro e do terminal não mudou. Sem React nem rede.
import type { Lang } from '../../types';
import type { Album, Rating, TheaterVisit } from './types';

// `3.5` → `★★★½`, mais o texto equivalente para leitor de tela ("3,5 de 5" / "3.5 out of 5").
export function formatRating(rating: Rating, lang: Lang) {
  const stars = '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : '');
  const value = lang === 'pt' ? String(rating).replace('.', ',') : String(rating);

  return { stars, label: lang === 'pt' ? `${value} de 5` : `${value} out of 5` };
}

// Data (e hora, se `withTime`) no formato do idioma. Data inválida devolve texto vazio: a
// interface omite a frase em vez de mostrar "Invalid Date".
export function formatSyncDate(iso: string, lang: Lang, timeZone?: string, withTime = true) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: withTime ? 'short' : undefined,
    timeZone,
  }).format(date);
}

export interface YearGroup<T> {
  // `AAAA`, ou `undated` para o que não tem data.
  key: string;
  items: T[];
}

// Agrupa por ano da data que `dateOf` devolve, do mais recente ao mais antigo; dentro do ano, a
// data mais recente primeiro. Sem data (ou fora do formato) vai ao grupo `undated`, por último.
export function groupByYearOf<T>(
  items: T[],
  dateOf: (item: T) => string | undefined,
): YearGroup<T>[] {
  const groups = new Map<string, T[]>();

  for (const item of items) {
    const date = dateOf(item);
    const match = date ? /^(\d{4})-(0[1-9]|1[0-2])/.exec(date) : null;
    const key = match ? match[1] : 'undated';

    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  const byDateDesc = (a: T, b: T) => (dateOf(b) ?? '').localeCompare(dateOf(a) ?? '');

  return [...groups]
    .map(([key, list]) => ({ key, items: key === 'undated' ? list : [...list].sort(byDateDesc) }))
    .sort((a, b) => {
      if (a.key === 'undated') return 1;
      if (b.key === 'undated') return -1;

      return b.key.localeCompare(a.key);
    });
}

const locale = (lang: Lang) => (lang === 'pt' ? 'pt-BR' : 'en-US');

// "07 de nov." / "Nov 07" a partir de `AAAA-MM-DD`. Lê a data como UTC: sem deslocamento de
// fuso, o dia exibido é sempre o do texto. Fora do formato devolve vazio.
export function formatDay(day: string, lang: Lang) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(day);

  if (!match) return '';

  return new Intl.DateTimeFormat(locale(lang), {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])));
}

// Disco em destaque no hub: o primeiro "em rotação"; sem rotação, o primeiro da lista.
export const featuredAlbum = (albums: readonly Album[]) =>
  albums.find((a) => a.inRotation) ?? albums[0];

// Última peça: a de data mais recente; peça sem data nunca é "a última".
export const latestPlay = (visits: readonly TheaterVisit[]) =>
  groupByYearOf([...visits], (v) => v.date).find((g) => g.key !== 'undated')?.items[0];

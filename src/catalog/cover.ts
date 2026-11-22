// Capa tipográfica (spec 005, TD-008, FR-011). Puro e sem zod.

/** Quantos tons de capa existem (`--cover-1` a `--cover-6`). */
export const COVER_TONES = 6;

/**
 * Tom da capa pelo índice do projeto na ordem DECLARADA do conteúdo: filtrar ou reordenar a tela não
 * muda a cor de um projeto, e um projeto novo no fim não muda os outros. Devolve 1 a 6.
 */
export function coverTone(index: number): number {
  return (((index % COVER_TONES) + COVER_TONES) % COVER_TONES) + 1;
}

const ALPHANUMERIC = /[\p{L}\p{N}]/u;

/** Primeiro caractere alfanumérico do nome; sem nenhum, o primeiro grapheme; nome vazio, vazio. */
export function coverInitial(name: string): string {
  for (const char of name) {
    if (ALPHANUMERIC.test(char)) return char.toLocaleUpperCase();
  }

  const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name);
  const first = segments[Symbol.iterator]().next();

  return first.done ? '' : first.value.segment;
}

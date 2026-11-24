import { z } from 'zod';
import type { Localized } from '../../types';
import { ContentDateSchema, type ContentDate } from './date';
import { linkProblem } from './link';
import { makeShelfSchema, type Shelf, type ShelfPhoto, type ShelfTone } from './shelf';
import { commonItemFields } from './shelfItem';

// Filme da prateleira (008, FR-004, TD-002). Nada de `diretor`, `favorito`, `tmdbId` (Q-D3).

export interface ContentFilm {
  slug: string;
  titulo: string;
  ano: number;
  assistidoEm?: ContentDate;
  nota?: number;
  resenha?: Localized;
  tom?: ShelfTone;
  foto?: ShelfPhoto;
  editadoEm: string;
  letterboxdUri?: string;
}

export type ContentFilmShelf = Shelf<ContentFilm>;

// Ano de lançamento: inteiro de 4 dígitos (mesma regra da 001, como em `academics.ts`).
const YearSchema = z
  .number({ error: 'ano não é um número inteiro' })
  .int('ano não é inteiro')
  .min(1000, 'ano sem 4 dígitos')
  .max(9999, 'ano sem 4 dígitos');

const LETTERBOXD_HOSTS = ['boxd.it', 'letterboxd.com'];

/** Motivo (PT) de um `letterboxdUri` que não vale, ou `null`. Só `https` em `boxd.it` ou `letterboxd.com`. */
export function letterboxdUriProblem(value: unknown): string | null {
  const problem = linkProblem(value);

  if (problem) return problem;
  if (!/^https:/i.test(value as string)) return 'precisa de https';

  const host = new URL(value as string).hostname.toLowerCase();

  return LETTERBOXD_HOSTS.includes(host)
    ? null
    : `domínio "${host}" não aceito (aceitos: ${LETTERBOXD_HOSTS.join(', ')})`;
}

const LetterboxdUriSchema = z
  .unknown()
  .superRefine((value, ctx) => {
    const problem = letterboxdUriProblem(value);

    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  })
  .optional();

export const FilmSchema = z.strictObject({
  slug: commonItemFields.slug,
  titulo: commonItemFields.titulo,
  ano: YearSchema,
  assistidoEm: ContentDateSchema.optional(),
  nota: commonItemFields.nota,
  resenha: commonItemFields.resenha,
  tom: commonItemFields.tom,
  foto: commonItemFields.foto,
  editadoEm: commonItemFields.editadoEm,
  letterboxdUri: LetterboxdUriSchema,
}) as unknown as z.ZodType<ContentFilm>;

export const FilmsSchema = makeShelfSchema<ContentFilm>(FilmSchema);

import { z } from 'zod';
import type { Localized } from '../../types';
import { compareDates } from '../dates';
import { ContentDateSchema, type ContentDate } from './date';
import { textProblem } from './localized';
import { makeShelfSchema, type Shelf, type ShelfPhoto, type ShelfTone } from './shelf';
import { commonItemFields } from './shelfItem';

// Livro da prateleira (008, FR-005, TD-003). Nada de `paginas`, `paginaAtual`, link por item (Q-D3).

export const BOOK_STATES = ['lendo', 'lido', 'quero-ler', 'abandonado'] as const;
export type BookState = (typeof BOOK_STATES)[number];

export interface ContentBook {
  slug: string;
  titulo: string;
  autores: string[];
  estado: BookState;
  iniciadoEm?: ContentDate;
  lidoEm?: ContentDate;
  nota?: number;
  resenha?: Localized;
  tom?: ShelfTone;
  foto?: ShelfPhoto;
  editadoEm: string;
}

export type ContentBookShelf = Shelf<ContentBook>;

const AuthorSchema = z.unknown().superRefine((value, ctx) => {
  const problem = textProblem(value);

  if (problem) ctx.addIssue({ code: 'custom', message: problem });
});

const BaseSchema = z.strictObject({
  slug: commonItemFields.slug,
  titulo: commonItemFields.titulo,
  autores: z.array(AuthorSchema).min(1, 'precisa de pelo menos 1 autor'),
  estado: z.enum(BOOK_STATES, {
    error: `estado fora da lista (${BOOK_STATES.join(', ')})`,
  }),
  iniciadoEm: ContentDateSchema.optional(),
  lidoEm: ContentDateSchema.optional(),
  nota: commonItemFields.nota,
  resenha: commonItemFields.resenha,
  tom: commonItemFields.tom,
  foto: commonItemFields.foto,
  editadoEm: commonItemFields.editadoEm,
});

// Regras entre campos (TD-003): o caminho aponta para o campo, no formato da 001.
export const BookSchema = BaseSchema.superRefine((book, ctx) => {
  const fail = (field: string, message: string) =>
    ctx.addIssue({ code: 'custom', path: [field], message });

  if (book.estado === 'lendo') {
    if (book.iniciadoEm === undefined) fail('iniciadoEm', 'obrigatório quando estado é "lendo"');
    if (book.lidoEm !== undefined) fail('lidoEm', 'livro "lendo" não tem data de término');
  }

  if (book.estado === 'quero-ler') {
    if (book.nota !== undefined) fail('nota', 'livro "quero-ler" não tem nota');
    if (book.iniciadoEm !== undefined) fail('iniciadoEm', 'livro "quero-ler" não tem data');
    if (book.lidoEm !== undefined) fail('lidoEm', 'livro "quero-ler" não tem data');
  }

  if (
    book.iniciadoEm !== undefined &&
    book.lidoEm !== undefined &&
    compareDates(book.iniciadoEm as ContentDate, book.lidoEm as ContentDate) === 'b-antes'
  ) {
    fail('lidoEm', 'não pode ser antes de iniciadoEm');
  }
}) as unknown as z.ZodType<ContentBook>;

export const BooksSchema = makeShelfSchema<ContentBook>(BookSchema);

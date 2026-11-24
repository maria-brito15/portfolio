import { z } from 'zod';
import type { Localized } from '../../types';
import { EditedOnSchema, PhotoSchema, SlugSchema, ToneSchema } from './shelf';
import { LocalizedTextSchema, textProblem } from './localized';
import { RatingSchema } from './rating';

// Campos que o filme e o livro dividem (008, TD-002, TD-003). As regras que cruzam itens e o marcador
// de exemplo ficam em `makeShelfSchema` (`shelf.ts`).

/** Resenha curta: até 600 caracteres por idioma (Q-D4). */
export const MAX_REVIEW_LENGTH = 600;

/** Nome próprio, um só texto (Q-D2): não vazio, sem só espaços ou invisíveis. */
export const TitleSchema = z.unknown().superRefine((value, ctx) => {
  const problem = textProblem(value);

  if (problem) ctx.addIssue({ code: 'custom', message: problem });
}) as unknown as z.ZodType<string>;

/** PT e EN obrigatórios quando a resenha existe; cada idioma com até 600 caracteres. */
export const ReviewSchema = LocalizedTextSchema.superRefine((value, ctx) => {
  if (typeof value !== 'object' || value === null) return;

  for (const lang of ['pt', 'en'] as const) {
    const text = (value as Record<string, unknown>)[lang];

    if (typeof text !== 'string') continue;

    const size = [...text].length;

    if (size > MAX_REVIEW_LENGTH) {
      ctx.addIssue({
        code: 'custom',
        path: [lang],
        message: `resenha curta: ${size} caracteres (máximo ${MAX_REVIEW_LENGTH})`,
      });
    }
  }
}).optional() as unknown as z.ZodType<Localized | undefined>;

/** Campos comuns, na ordem em que a Duda os lê no arquivo. */
export const commonItemFields = {
  slug: SlugSchema,
  titulo: TitleSchema,
  nota: RatingSchema,
  resenha: ReviewSchema,
  tom: ToneSchema,
  foto: PhotoSchema,
  editadoEm: EditedOnSchema,
};

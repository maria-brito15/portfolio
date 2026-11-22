// Rubrica do catálogo de projetos (spec 005, TD-005, FR-008): os critérios públicos e a regra de
// cálculo, iguais para todos os projetos. A escala (0,5 a 5, passo 0,5) NÃO é campo: vem de
// `RATING_*` (001). A quantidade de critérios é dado (N), nunca constante de código.
import { z } from 'zod';
import type { Localized } from '../../types';
import { LocalizedTextSchema } from './localized';
import { tagIdProblem } from './tag';

export interface ContentCriterion {
  id: string;
  label: Localized;
  /** O que o critério significa. Opcional: só entra o que a Duda escreveu ou aprovou. */
  description?: Localized;
}

export interface ContentRubric {
  criteria: ContentCriterion[];
  /** Regra de cálculo, com `{n}` no lugar da quantidade de critérios. */
  rule: Localized;
}

const IdSchema = z.unknown().superRefine((value, ctx) => {
  const problem = tagIdProblem(value);

  if (problem) ctx.addIssue({ code: 'custom', message: problem });
});

const CriterionSchema = z.strictObject({
  id: IdSchema,
  label: LocalizedTextSchema,
  description: LocalizedTextSchema.optional(),
});

export const RubricSchema = z.strictObject({
  criteria: z
    .array(CriterionSchema)
    .min(1, 'a rubrica precisa de pelo menos 1 critério')
    .superRefine((criteria, ctx) => {
      const firstSeen = new Map<string, number>();

      criteria.forEach((criterion, index) => {
        const id = criterion.id as unknown as string;
        const first = firstSeen.get(id);

        if (first === undefined) {
          firstSeen.set(id, index);

          return;
        }

        ctx.addIssue({
          code: 'custom',
          path: [index, 'id'],
          message: `identificador repetido "${id}" (já usado em criteria[${first}])`,
        });
      });
    }),
  rule: LocalizedTextSchema,
}) as unknown as z.ZodType<ContentRubric>;

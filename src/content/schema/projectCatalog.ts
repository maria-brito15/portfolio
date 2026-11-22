// Entrada do catálogo por projeto (spec 005, TD-005): o que a 003 não tem (uma frase, papel,
// equipe, estado, demonstração e notas por critério). Uma entrada por projeto, `id` igual ao da 003.
// A regra "entre arquivos" (o id existe, todo projeto tem entrada, a chave de nota é critério) vive
// aqui, numa fábrica que recebe os ids lidos dos outros dois arquivos de conteúdo.
import { z } from 'zod';
import type { Localized } from '../../types';
import { LinkSchema } from './link';
import { LocalizedTextSchema, typeNameInPt } from './localized';
import { withNoPlaceholders } from './placeholder';
import { ratingProblem } from './rating';
import { tagIdProblem } from './tag';

export const MAX_SUMMARY_LENGTH = 200;

export interface ContentCatalogEntry {
  id: string;
  /** Uma frase (sem quebra de linha, até 200 caracteres). Ausente até a Duda escrever. */
  summary?: Localized;
  role?: Localized;
  team?: Localized;
  /** Texto livre dela, não enumeração: nenhum estado é inventado. */
  status?: Localized;
  /** Só `https` (FR-012). */
  demo?: string;
  /** Nota por id de critério, de 0,5 a 5; chave ausente = ainda não avaliado (nunca 0). */
  scores?: Partial<Record<string, number>>;
}

export interface CatalogSchemaContext {
  projectIds: readonly string[];
  criteriaIds: readonly string[];
}

const IdSchema = z.unknown().superRefine((value, ctx) => {
  const problem = tagIdProblem(value);

  if (problem) ctx.addIssue({ code: 'custom', message: problem });
});

const SummarySchema = LocalizedTextSchema.superRefine((value, ctx) => {
  if (typeof value !== 'object' || value === null) return;

  for (const lang of ['pt', 'en'] as const) {
    const text: unknown = (value as Record<string, unknown>)[lang];

    if (typeof text !== 'string') continue;
    if (/[\r\n]/.test(text)) {
      ctx.addIssue({ code: 'custom', path: [lang], message: 'frase com quebra de linha' });
    } else if (text.length > MAX_SUMMARY_LENGTH) {
      ctx.addIssue({
        code: 'custom',
        path: [lang],
        message: `frase com ${text.length} caracteres (máximo ${MAX_SUMMARY_LENGTH})`,
      });
    }
  }
});

const DemoSchema = LinkSchema.superRefine((value, ctx) => {
  if (typeof value === 'string' && !value.startsWith('https://')) {
    ctx.addIssue({ code: 'custom', message: 'demonstração precisa de https' });
  }
});

function scoresSchema(criteriaIds: readonly string[]) {
  const accepted = new Set(criteriaIds);

  return z.unknown().superRefine((value, ctx) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      ctx.addIssue({
        code: 'custom',
        message: `esperado objeto de notas por critério, recebido ${typeNameInPt(value)}`,
      });

      return;
    }

    for (const [key, score] of Object.entries(value)) {
      if (!accepted.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `critério "${key}" não existe (aceitos: ${criteriaIds.join(', ')})`,
        });
        continue;
      }
      if (score === undefined) continue;

      const problem = ratingProblem(score);

      if (problem) ctx.addIssue({ code: 'custom', path: [key], message: problem });
    }
  });
}

export function makeProjectCatalogSchema({ projectIds, criteriaIds }: CatalogSchemaContext) {
  const known = new Set(projectIds);
  const Entry = z.strictObject({
    id: IdSchema,
    summary: SummarySchema.optional(),
    role: LocalizedTextSchema.optional(),
    team: LocalizedTextSchema.optional(),
    status: LocalizedTextSchema.optional(),
    demo: DemoSchema.optional(),
    scores: scoresSchema(criteriaIds).optional(),
  });

  return withNoPlaceholders(
    z.array(Entry).superRefine((entries, ctx) => {
      const firstSeen = new Map<string, number>();

      entries.forEach((entry, index) => {
        const id = entry.id as unknown as string;

        if (typeof id !== 'string') return;

        const first = firstSeen.get(id);

        if (first !== undefined) {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'id'],
            message: `identificador repetido "${id}" (já usado em [${first}])`,
          });

          return;
        }

        firstSeen.set(id, index);
        if (!known.has(id)) {
          ctx.addIssue({
            code: 'custom',
            path: [index, 'id'],
            message: `projeto "${id}" não existe no conteúdo`,
          });
        }
      });

      for (const id of projectIds) {
        if (!firstSeen.has(id)) {
          ctx.addIssue({
            code: 'custom',
            message: `projeto "${id}" sem entrada no catálogo`,
          });
        }
      }
    }),
  ) as unknown as z.ZodType<ContentCatalogEntry[]>;
}

import { z } from 'zod';
import { CalendarDateSchema } from './calendarDate';
import { ImageSchema, type ContentImage } from './image';
import { linkProblem } from './link';
import { textProblem, typeNameInPt } from './localized';
import { itemMarkerProblems } from './marker';

// Base das prateleiras de filmes e livros (008, TD-001, TD-004, TD-005). Os schemas do filme e do
// livro (T1.2) entram em `makeShelfSchema` como o schema do item.

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Os seis tons de apoio da capa tipográfica (a 002 mapeia nos escuros por CSS, Q-D6). */
export const SHELF_TONES = ['peach', 'lilac', 'mint', 'lemon', 'sky', 'pink'] as const;
export type ShelfTone = (typeof SHELF_TONES)[number];

/** `editadoEm`: dia real `AAAA-MM-DD`, a mesma regra de dia da 003 (sem regra nova). */
export const EditedOnSchema = CalendarDateSchema;

export function slugProblem(value: unknown): string | null {
  if (value === undefined) return 'slug ausente';
  if (typeof value !== 'string') return `esperado texto, recebido ${typeNameInPt(value)}`;
  if (!SLUG_PATTERN.test(value)) {
    return `slug inválido "${value}" (minúsculas, números e "-", sem espaço nem acento)`;
  }

  return null;
}

export const SlugSchema = z.unknown().superRefine((value, ctx) => {
  const problem = slugProblem(value);

  if (problem) ctx.addIssue({ code: 'custom', message: problem });
}) as unknown as z.ZodType<string>;

export function toneProblem(value: unknown): string | null {
  if (typeof value !== 'string') return `esperado texto, recebido ${typeNameInPt(value)}`;
  if (!(SHELF_TONES as readonly string[]).includes(value)) {
    return `tom inválido "${value}" (aceitos: ${SHELF_TONES.join(', ')})`;
  }

  return null;
}

/** Opcional: sem `tom`, a página deriva um do `slug`. */
export const ToneSchema = z
  .unknown()
  .superRefine((value, ctx) => {
    const problem = toneProblem(value);

    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  })
  .optional() as unknown as z.ZodType<ShelfTone | undefined>;

// ---------------------------------------------------------------------------------------------
// Foto e registro de autoria (TD-004)

const RegistryText = z.unknown().superRefine((value, ctx) => {
  const problem = textProblem(value);

  if (problem) ctx.addIssue({ code: 'custom', message: problem });
});

const OwnPhoto = z.strictObject({ tipo: z.literal('propria') });
const ThirdPartyPhoto = z.strictObject({
  tipo: z.literal('terceiros'),
  origem: RegistryText,
  licenca: RegistryText,
  atribuicao: RegistryText,
  verificadoEm: CalendarDateSchema,
});

export type PhotoAuthorship =
  | { tipo: 'propria' }
  | {
      tipo: 'terceiros';
      origem: string;
      licenca: string;
      atribuicao: string;
      verificadoEm: string;
    };

const AUTHORSHIP_KINDS = 'propria ou terceiros';

// Escolhe pelo `tipo` e deixa o schema certo dizer o campo que falta, em vez de um "entrada inválida".
export const AuthorshipSchema = z.unknown().superRefine((value, ctx) => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    ctx.addIssue({
      code: 'custom',
      message: `esperado objeto com tipo ${AUTHORSHIP_KINDS}, recebido ${typeNameInPt(value)}`,
    });

    return;
  }

  const kind = (value as { tipo?: unknown }).tipo;
  const schema = kind === 'propria' ? OwnPhoto : kind === 'terceiros' ? ThirdPartyPhoto : null;

  if (!schema) {
    ctx.addIssue({
      code: 'custom',
      path: ['tipo'],
      message: `tipo de autoria inválido (aceitos: ${AUTHORSHIP_KINDS})`,
    });

    return;
  }

  const result = schema.safeParse(value);

  if (result.success) return;

  for (const issue of result.error.issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) {
        ctx.addIssue({ code: 'custom', path: [key], message: `campo não suportado "${key}"` });
      }
    } else {
      ctx.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }
  }
}) as unknown as z.ZodType<PhotoAuthorship>;

export interface ShelfPhoto {
  imagem: ContentImage;
  autoria: PhotoAuthorship;
}

/** Foto opcional: imagem local validada pela 001 mais o registro de autoria. */
export const PhotoSchema = z
  .strictObject({ imagem: ImageSchema, autoria: AuthorshipSchema })
  .optional() as unknown as z.ZodType<ShelfPhoto | undefined>;

// ---------------------------------------------------------------------------------------------
// Prateleira

function profileProblem(value: unknown): string | null {
  const problem = linkProblem(value);

  if (problem) return problem;

  return /^https:/i.test(value as string) ? null : 'precisa de https';
}

const ProfileSchema = z
  .unknown()
  .superRefine((value, ctx) => {
    const problem = profileProblem(value);

    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  })
  .optional();

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export interface Shelf<Item> {
  perfil?: string;
  historicoCompleto: boolean;
  colchetesPermitidos?: string[];
  itens: Item[];
}

/**
 * Prateleira `{ perfil?, historicoCompleto, colchetesPermitidos?, itens }`. As regras que cruzam
 * itens (`slug` único, `letterboxdUri` único, `colchetesPermitidos`, marcador de exemplo) ficam
 * aqui; o schema do item (filme ou livro) traz as regras de cada campo.
 */
export function makeShelfSchema<Item>(itemSchema: z.ZodType<Item>): z.ZodType<Shelf<Item>> {
  const Base = z.strictObject({
    perfil: ProfileSchema,
    historicoCompleto: z.boolean({ error: 'esperado booleano (true ou false)' }),
    colchetesPermitidos: z.array(z.string()).optional(),
    itens: z.array(itemSchema),
  });

  return Base.superRefine((data, ctx) => {
    const itens: unknown[] = Array.isArray(data.itens) ? data.itens : [];

    if (data.historicoCompleto === true && itens.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['historicoCompleto'],
        message: 'true com 0 itens',
      });
    }

    const slugs = new Set<string>();
    const uris = new Set<string>();

    itens.forEach((item, index) => {
      if (!isRecord(item)) return;

      const { slug, letterboxdUri } = item;

      if (typeof slug === 'string') {
        if (slugs.has(slug)) {
          ctx.addIssue({
            code: 'custom',
            path: ['itens', index, 'slug'],
            message: `repetido (${slug})`,
          });
        }
        slugs.add(slug);
      }

      if (typeof letterboxdUri === 'string') {
        if (uris.has(letterboxdUri)) {
          ctx.addIssue({
            code: 'custom',
            path: ['itens', index, 'letterboxdUri'],
            message: `repetido (${letterboxdUri})`,
          });
        }
        uris.add(letterboxdUri);
      }
    });

    const allowed = new Set<string>(data.colchetesPermitidos ?? []);

    (data.colchetesPermitidos ?? []).forEach((slug, index) => {
      if (!slugs.has(slug)) {
        ctx.addIssue({
          code: 'custom',
          path: ['colchetesPermitidos', index],
          message: `slug ${slug} não existe`,
        });
      }
    });

    itens.forEach((item, index) => {
      const slug = isRecord(item) && typeof item.slug === 'string' ? item.slug : '';

      for (const { path, reason } of itemMarkerProblems(item, allowed.has(slug))) {
        ctx.addIssue({ code: 'custom', path: ['itens', index, ...path], message: reason });
      }
    });
  }) as unknown as z.ZodType<Shelf<Item>>;
}

// Estudo de caso (spec 006, TD-002, TD-003, design §5.1): marcação dentro do texto e blocos.
// Tudo é dado simples (001, §5): nada de `ReactNode`, função ou HTML. Nenhum caractere de texto é
// especial: `*` e `<` são literais (EC-08), e a ênfase é um objeto tipado, nunca sintaxe em string.
import { z } from 'zod';
import { LANGS, type Localized } from '../../types';
import { LocalizedTextSchema, textProblem, typeNameInPt } from './localized';

// ---------------------------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------------------------

/** Trecho de texto: texto puro ou um dos três elementos de marcação (aninhável até profundidade 3). */
export type Inline =
  string | { code: string } | { strong: Inline | Inline[] } | { em: Inline | Inline[] };

/** Um parágrafo. */
export type Rich = Inline[];

/** Um ou mais parágrafos (célula, item de lista, bloco). */
export type Flow = Rich[];

/** Valor por idioma; os dois são obrigatórios (001, FR-007 e FR-014). */
export type LocOf<T> = Record<'pt' | 'en', T>;

export type CaseBlock =
  | { kind: 'p'; text: LocOf<Rich> }
  | { kind: 'h3'; text: Localized }
  | { kind: 'list'; items: LocOf<Flow>[] }
  | { kind: 'callout'; text: LocOf<Flow> }
  | { kind: 'tech'; text: LocOf<Flow> }
  | { kind: 'example'; label: Localized; text: LocOf<Flow> }
  | {
      kind: 'terms';
      headers: [Localized, Localized];
      rows: { term: LocOf<Rich>; text: LocOf<Flow> }[];
    };

/** Profundidade máxima da marcação: `strong > strong > em` (EC-08, TD-002). */
export const MAX_INLINE_DEPTH = 3;

// ---------------------------------------------------------------------------------------------
// Marcação
// ---------------------------------------------------------------------------------------------

type Issue = { path: PropertyKey[]; message: string };

const MARKS = ['code', 'strong', 'em'] as const;

function describe(value: unknown): string {
  return typeNameInPt(value);
}

/** Texto visível de um trecho (para saber se um parágrafo ou uma marcação está vazio). */
export function inlineText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(inlineText).join('');
  if (typeof value !== 'object' || value === null) return '';

  const record = value as Record<string, unknown>;

  return inlineText(record.code ?? record.strong ?? record.em);
}

// `depth` é a quantidade de marcações abertas em volta do trecho; abrir a 4ª é o erro.
function inlineIssues(value: unknown, depth: number, path: PropertyKey[]): Issue[] {
  if (typeof value === 'string') return [];

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => inlineIssues(item, depth, [...path, index]));
  }

  if (typeof value !== 'object' || value === null) {
    return [{ path, message: `esperado texto ou marcação, recebido ${describe(value)}` }];
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);

  // Um bloco dentro de um texto (por exemplo, uma lista dentro de um item) não é marcação.
  if ('kind' in record) {
    return [
      { path, message: `bloco "${String(record.kind)}" dentro de texto (sem aninhar blocos)` },
    ];
  }

  const [mark] = keys;

  if (keys.length !== 1 || !(MARKS as readonly string[]).includes(mark!)) {
    return [
      {
        path,
        message: `tipo de marcação desconhecido (aceitos: texto, ${MARKS.join(', ')})`,
      },
    ];
  }

  if (depth + 1 > MAX_INLINE_DEPTH) {
    return [{ path, message: `profundidade de marcação > ${MAX_INLINE_DEPTH}` }];
  }

  const inner = record[mark!];

  if (mark === 'code') {
    const problem = textProblem(inner);

    return problem ? [{ path: [...path, 'code'], message: problem }] : [];
  }

  if (inlineText(inner).trim() === '') {
    return [{ path: [...path, mark!], message: 'marcação vazia (só espaços)' }];
  }

  return inlineIssues(inner, depth + 1, [...path, mark!]);
}

/** Problemas de um erro do zod, com `unrecognized_keys` aberto em um problema por campo. */
function flatIssues(error: z.ZodError): Issue[] {
  return error.issues.flatMap((issue): Issue[] =>
    issue.code === 'unrecognized_keys'
      ? issue.keys.map((key) => ({
          path: [...issue.path, key],
          message: `campo não suportado "${key}"`,
        }))
      : [{ path: issue.path, message: issue.message }],
  );
}

const emit = (ctx: z.RefinementCtx, issues: Issue[], prefix: PropertyKey[] = []) => {
  for (const issue of issues) {
    ctx.addIssue({ code: 'custom', path: [...prefix, ...issue.path], message: issue.message });
  }
};

/** Um parágrafo: lista de trechos, com algum texto visível. */
export const RichSchema = z.unknown().superRefine((value, ctx) => {
  if (!Array.isArray(value)) {
    ctx.addIssue({
      code: 'custom',
      message: `esperado lista de trechos, recebido ${describe(value)}`,
    });

    return;
  }

  const issues = inlineIssues(value, 0, []);

  emit(ctx, issues);

  if (issues.length === 0 && inlineText(value).trim() === '') {
    ctx.addIssue({ code: 'custom', message: 'texto vazio (só espaços)' });
  }
}) as unknown as z.ZodType<Rich>;

/** Um ou mais parágrafos. */
export const FlowSchema = z.unknown().superRefine((value, ctx) => {
  if (!Array.isArray(value)) {
    ctx.addIssue({
      code: 'custom',
      message: `esperado lista de parágrafos, recebido ${describe(value)}`,
    });

    return;
  }

  if (value.length === 0) {
    ctx.addIssue({ code: 'custom', message: 'precisa de pelo menos 1 parágrafo' });

    return;
  }

  value.forEach((paragraph, index) => {
    const result = RichSchema.safeParse(paragraph);

    if (!result.success) {
      emit(ctx, flatIssues(result.error), [index]);
    }
  });
}) as unknown as z.ZodType<Flow>;

// ---------------------------------------------------------------------------------------------
// Por idioma
// ---------------------------------------------------------------------------------------------

function parseInto(ctx: z.RefinementCtx, schema: z.ZodType, value: unknown, prefix: PropertyKey[]) {
  const result = schema.safeParse(value);

  if (!result.success) {
    emit(ctx, flatIssues(result.error), prefix);
  }
}

/** `{ pt, en }` com os dois obrigatórios, nenhum a mais, e cada lado validado por `inner`. */
export function locOf<T>(inner: z.ZodType<T>): z.ZodType<LocOf<T>> {
  return z.unknown().superRefine((value, ctx) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      ctx.addIssue({
        code: 'custom',
        message: `esperado objeto com ${LANGS.join(' e ')}, recebido ${describe(value)}`,
      });

      return;
    }

    const record = value as Record<string, unknown>;

    for (const key of Object.keys(record)) {
      if (!(LANGS as readonly string[]).includes(key)) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `idioma não suportado "${key}" (aceitos: ${LANGS.join(', ')})`,
        });
      }
    }

    for (const lang of LANGS) {
      if (record[lang] === undefined) {
        ctx.addIssue({ code: 'custom', path: [lang], message: 'texto ausente' });
      } else {
        parseInto(ctx, inner, record[lang], [lang]);
      }
    }
  }) as unknown as z.ZodType<LocOf<T>>;
}

// ---------------------------------------------------------------------------------------------
// Blocos
// ---------------------------------------------------------------------------------------------

const ListItemsSchema = z.array(locOf(FlowSchema)).min(1, 'a lista precisa de pelo menos 1 item');

const TermRowSchema = z.strictObject({ term: locOf(RichSchema), text: locOf(FlowSchema) });

const BLOCK_SHAPES: Record<CaseBlock['kind'], z.ZodType> = {
  p: z.strictObject({ kind: z.literal('p'), text: locOf(RichSchema) }),
  h3: z.strictObject({ kind: z.literal('h3'), text: LocalizedTextSchema }),
  list: z.strictObject({ kind: z.literal('list'), items: ListItemsSchema }),
  callout: z.strictObject({ kind: z.literal('callout'), text: locOf(FlowSchema) }),
  tech: z.strictObject({ kind: z.literal('tech'), text: locOf(FlowSchema) }),
  example: z.strictObject({
    kind: z.literal('example'),
    label: LocalizedTextSchema,
    text: locOf(FlowSchema),
  }),
  terms: z.strictObject({
    kind: z.literal('terms'),
    headers: z.tuple([LocalizedTextSchema, LocalizedTextSchema]),
    rows: z.array(TermRowSchema).min(1, 'a tabela precisa de pelo menos 1 linha'),
  }),
};

export const BLOCK_KINDS = Object.keys(BLOCK_SHAPES) as CaseBlock['kind'][];

/** Um bloco da seção. `kind` desconhecido tem mensagem própria; o resto é do schema do tipo. */
export const CaseBlockSchema = z.unknown().superRefine((value, ctx) => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    ctx.addIssue({
      code: 'custom',
      message: `esperado bloco (objeto), recebido ${describe(value)}`,
    });

    return;
  }

  const kind = (value as Record<string, unknown>).kind;

  if (typeof kind !== 'string' || !(BLOCK_KINDS as string[]).includes(kind)) {
    ctx.addIssue({
      code: 'custom',
      path: ['kind'],
      message: `tipo de bloco desconhecido "${String(kind)}" (aceitos: ${BLOCK_KINDS.join(', ')})`,
    });

    return;
  }

  const result = BLOCK_SHAPES[kind as CaseBlock['kind']].safeParse(value);

  if (!result.success) {
    emit(ctx, flatIssues(result.error));
  }
}) as unknown as z.ZodType<CaseBlock>;

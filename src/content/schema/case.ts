// Estudo de caso (spec 006, TD-002, TD-003, design §5.1): marcação dentro do texto e blocos.
// Tudo é dado simples (001, §5): nada de `ReactNode`, função ou HTML. Nenhum caractere de texto é
// especial: `*` e `<` são literais (EC-08), e a ênfase é um objeto tipado, nunca sintaxe em string.
import { z } from 'zod';
import { LANGS, type Localized } from '../../types';
import { LocalizedTextSchema, textProblem, typeNameInPt } from './localized';
import { withNoPlaceholders } from './placeholder';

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

// ---------------------------------------------------------------------------------------------
// Seção, decisão e caso (T2.2, TD-003, TD-010)
// ---------------------------------------------------------------------------------------------

export const SECTION_ROLES = ['context', 'body', 'decisions', 'outcome', 'glossary'] as const;

export type SectionRole = (typeof SECTION_ROLES)[number];

export interface CaseSection {
  /** Âncora por idioma (`#contexto` e `#context`): preserva os links que já circulam (TD-010). */
  id: Localized;
  role: SectionRole;
  /** Rótulo do índice, separado do título (FR-007: o texto atual do índice fica como está). */
  tocLabel: Localized;
  title: Localized;
  blocks: CaseBlock[];
}

export interface CaseDecision {
  decision: Localized;
  gain: Localized;
  cost: Localized;
}

export interface CaseScopeItem {
  label: Localized;
  text: LocOf<Rich>;
}

export interface ContentCase {
  /** Slug estável, igual ao id da rota. */
  id: string;
  /** Id da rota em `src/data/routes.ts`. */
  route: string;
  /** Id do projeto (spec 003). */
  project: string;
  badge: Localized;
  title: Localized;
  summary: LocOf<Rich>;
  scope: CaseScopeItem[];
  sections: CaseSection[];
  decisions: CaseDecision[];
}

/** Âncora: minúscula, número e hífen; sem espaço nem acento. */
export const ANCHOR_PATTERN = /^[a-z0-9-]+$/;

// Ids que a própria página usa (título do escopo e do índice): uma seção não pode tomá-los.
export const RESERVED_ANCHORS = ['scope-title', 'case-index-title'] as const;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const AnchorSchema = LocalizedTextSchema.superRefine((value, ctx) => {
  if (typeof value !== 'object' || value === null) return;

  for (const lang of LANGS) {
    const id: unknown = (value as Record<string, unknown>)[lang];

    if (typeof id !== 'string') continue;
    if (!ANCHOR_PATTERN.test(id)) {
      ctx.addIssue({
        code: 'custom',
        path: [lang],
        message: 'âncora fora do formato (só a-z, 0-9 e hífen, sem espaço nem acento)',
      });
    } else if ((RESERVED_ANCHORS as readonly string[]).includes(id)) {
      ctx.addIssue({ code: 'custom', path: [lang], message: `âncora "${id}" é reservada` });
    }
  }
});

const SectionSchema = z.strictObject({
  id: AnchorSchema,
  role: z.enum(SECTION_ROLES, {
    error: () => `papel desconhecido (aceitos: ${SECTION_ROLES.join(', ')})`,
  }),
  tocLabel: LocalizedTextSchema,
  title: LocalizedTextSchema,
  blocks: z.array(CaseBlockSchema).min(1, 'a seção precisa de pelo menos 1 bloco'),
});

const DecisionSchema = z.strictObject({
  decision: LocalizedTextSchema,
  gain: LocalizedTextSchema,
  cost: LocalizedTextSchema,
});

const ScopeItemSchema = z.strictObject({
  label: LocalizedTextSchema,
  text: locOf(RichSchema),
});

// Regras entre seções (design §5.1): papéis e âncoras únicas por idioma.
function sectionsIssues(sections: readonly CaseSection[], ctx: z.RefinementCtx): void {
  const roleAt = new Map<string, number>();

  sections.forEach((section, index) => {
    const role = section?.role;

    if (typeof role !== 'string') return;

    const unique = role !== 'body';
    const first = roleAt.get(role);

    if (unique && first !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: [index, 'role'],
        message: `papel '${role}' repetido (já usado em sections[${first}])`,
      });
    }
    if (first === undefined) roleAt.set(role, index);
  });

  // O primeiro papel de cada tipo é o que vale para as regras abaixo.
  for (const required of ['context', 'decisions'] as const) {
    if (!roleAt.has(required)) {
      ctx.addIssue({ code: 'custom', message: `falta a seção com papel '${required}'` });
    }
  }

  const contextAt = roleAt.get('context');

  if (contextAt !== undefined && contextAt !== 0) {
    ctx.addIssue({
      code: 'custom',
      path: [contextAt, 'role'],
      message: "a seção com papel 'context' é a primeira",
    });
  }

  for (const lang of LANGS) {
    const seen = new Map<string, number>();

    sections.forEach((section, index) => {
      const id: unknown = (section?.id as unknown as Record<string, unknown> | undefined)?.[lang];

      if (typeof id !== 'string') return;

      const first = seen.get(id);

      if (first !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'id', lang],
          message: `repetido (já usado em sections[${first}].id.${lang})`,
        });

        return;
      }
      seen.set(id, index);
    });
  }
}

export interface CaseSchemaContext {
  /** Ids dos projetos do conteúdo (spec 003); sem ele, só se exige que `project` seja um slug. */
  projectIds?: readonly string[];
}

const NoPlaceholders = withNoPlaceholders(z.unknown());

/** Cópia do dado com o texto de cada `{ code }` trocado por vazio (o caminho dos demais textos fica igual). */
function withoutCode(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutCode);
  if (typeof value !== 'object' || value === null) return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, key === 'code' ? '' : withoutCode(item)]),
  );
}

/** Fábrica do schema do caso: a regra "entre arquivos" (o projeto existe) recebe os ids de fora. */
export function makeCaseSchema({ projectIds }: CaseSchemaContext = {}) {
  const known = projectIds ? new Set(projectIds) : null;

  const Case = z.strictObject({
    id: z.string({ error: () => 'texto ausente' }).regex(SLUG, 'identificador fora do formato'),
    route: z.string({ error: () => 'texto ausente' }).regex(SLUG, 'identificador fora do formato'),
    project: z
      .string({ error: () => 'projeto de origem ausente' })
      .regex(SLUG, 'identificador de projeto fora do formato'),
    badge: LocalizedTextSchema,
    title: LocalizedTextSchema,
    summary: locOf(RichSchema),
    scope: z.array(ScopeItemSchema).min(1, 'o escopo precisa de pelo menos 1 item'),
    sections: z
      .array(SectionSchema)
      .min(1, 'o caso precisa de pelo menos 1 seção')
      .superRefine((sections, ctx) => sectionsIssues(sections as CaseSection[], ctx)),
    decisions: z.array(DecisionSchema).min(1, 'o caso precisa de pelo menos 1 decisão'),
  });

  return Case.superRefine((value, ctx) => {
    if (value.id !== value.route) {
      ctx.addIssue({
        code: 'custom',
        path: ['route'],
        message: `deve ser igual ao id do caso ("${value.id}"), recebido "${value.route}"`,
      });
    }
    if (known && !known.has(value.project)) {
      ctx.addIssue({
        code: 'custom',
        path: ['project'],
        message: `projeto "${value.project}" não existe no conteúdo`,
      });
    }

    // Pendência herdada da 001/003. Os trechos `code` ficam de fora: `a[0]` ou `@@unique([a, b])` são
    // código, não marcador `[entre colchetes]`. Recomendação adotada, a confirmar (T3.1).
    const marker = NoPlaceholders.safeParse(withoutCode(value));

    if (!marker.success) emit(ctx, flatIssues(marker.error));
  }) as unknown as z.ZodType<ContentCase>;
}

export const CaseSchema = makeCaseSchema();

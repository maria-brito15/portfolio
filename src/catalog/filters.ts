// Filtros do catálogo: opções, leitura do endereço e aplicação (spec 005, TD-001, TD-010; FR-003,
// FR-005, NFR-002). Puro e sem zod: vai ao navegador.
// Segurança: o valor do endereço nunca é guardado nem mostrado. O parser só ESCOLHE ids de uma lista
// fechada (as opções, que saem do conteúdo) consultada com `Set`/`Map`, então `__proto__`,
// `constructor` e texto malicioso simplesmente não existem como valor.
import type { Localized, ProjectDate } from '../types';

/** Uma etiqueta de stack só vira filtro se aparece em pelo menos esse número de projetos (DQ-009). */
export const MIN_PROJECTS_PER_STACK_FILTER = 2;
/** Limites do texto lido do endereço antes de comparar (TD-001). */
export const MAX_SEARCH_LENGTH = 2000;
export const MAX_FILTER_VALUES = 20;

export const FILTER_KEYS = ['stack', 'ano', 'tipo'] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

/** Único valor do filtro `tipo`: projeto com estudo de caso (Q-005). */
export const CASE_STUDY_FILTER = 'estudo-de-caso';

export interface FilterProject {
  /** Sem data (spec 017): não cria ano e não passa em filtro de ano. */
  start?: ProjectDate;
  stack: readonly { id: string; label: Localized }[];
  caseStudy?: string;
}

export interface StackOption {
  id: string;
  label: Localized;
}

export interface FilterOptions {
  /** Na ordem em que a etiqueta aparece pela primeira vez no conteúdo. */
  stack: StackOption[];
  /** Anos como texto de 4 dígitos, do mais recente ao mais antigo. */
  ano: string[];
  tipo: string[];
}

/** Valores escolhidos, cada grupo na ordem canônica (a das opções). */
export type FilterState = Record<FilterKey, string[]>;

export const EMPTY_FILTERS: FilterState = { stack: [], ano: [], tipo: [] };

/** As opções saem do conteúdo, nunca são escritas à mão (TD-010). */
export function filterOptions(projects: readonly FilterProject[]): FilterOptions {
  const counts = new Map<string, number>();
  const labels = new Map<string, Localized>();

  for (const project of projects) {
    for (const tag of project.stack) {
      counts.set(tag.id, (counts.get(tag.id) ?? 0) + 1);
      if (!labels.has(tag.id)) labels.set(tag.id, tag.label);
    }
  }

  const stack: StackOption[] = [];

  for (const [id, count] of counts) {
    if (count >= MIN_PROJECTS_PER_STACK_FILTER) stack.push({ id, label: labels.get(id)! });
  }

  const years = [
    ...new Set(projects.flatMap((project) => (project.start ? [project.start.year] : []))),
  ].sort((a, b) => b - a);
  const withCase = projects.filter((project) => project.caseStudy !== undefined).length;

  return {
    stack,
    ano: years.length >= 2 ? years.map(String) : [],
    tipo: withCase > 0 && withCase < projects.length ? [CASE_STUDY_FILTER] : [],
  };
}

function allowedValues(options: FilterOptions): Record<FilterKey, string[]> {
  return { stack: options.stack.map((option) => option.id), ano: options.ano, tipo: options.tipo };
}

/**
 * Lê `location.search` e devolve só valores conhecidos, repetidos uma vez, na ordem canônica.
 * Valor desconhecido, chave estranha e texto longo são descartados, sem erro (FR-005).
 */
export function parseFilters(search: string, options: FilterOptions): FilterState {
  const params = new URLSearchParams(search.slice(0, MAX_SEARCH_LENGTH));
  const allowed = allowedValues(options);
  const state: FilterState = { stack: [], ano: [], tipo: [] };

  for (const group of FILTER_KEYS) {
    const raw = params.get(group);

    if (raw === null) continue;

    const wanted = new Set(raw.split(',').slice(0, MAX_FILTER_VALUES));

    state[group] = allowed[group].filter((value) => wanted.has(value));
  }

  return state;
}

/** Texto da query (`?stack=a,b&ano=2026`) em ordem canônica; vazio quando não há filtro. */
export function serializeFilters(state: FilterState, options: FilterOptions): string {
  const allowed = allowedValues(options);
  const parts: string[] = [];

  for (const group of FILTER_KEYS) {
    const known = new Set(allowed[group]);
    const values = state[group].filter((value) => known.has(value));

    if (values.length > 0) parts.push(`${group}=${values.join(',')}`);
  }

  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

export const hasActiveFilters = (state: FilterState) =>
  FILTER_KEYS.some((group) => state[group].length > 0);

/** E entre grupos, OU dentro do grupo (Q-003). Passada única, com `Set` por grupo. */
export function applyFilters<T extends FilterProject>(
  projects: readonly T[],
  state: FilterState,
): T[] {
  const stacks = new Set(state.stack);
  const years = new Set(state.ano);
  const kinds = new Set(state.tipo);

  return projects.filter((project) => {
    if (stacks.size > 0 && !project.stack.some((tag) => stacks.has(tag.id))) return false;
    if (years.size > 0 && (!project.start || !years.has(String(project.start.year)))) return false;
    if (kinds.has(CASE_STUDY_FILTER) && project.caseStudy === undefined) return false;

    return true;
  });
}

/** Alterna um valor de um grupo mantendo a ordem canônica. */
export function toggleFilter(
  state: FilterState,
  group: FilterKey,
  value: string,
  options: FilterOptions,
): FilterState {
  const current = new Set(state[group]);

  if (current.has(value)) current.delete(value);
  else current.add(value);

  return { ...state, [group]: allowedValues(options)[group].filter((v) => current.has(v)) };
}

// Nota do projeto em aritmética inteira (spec 005, TD-006, FR-009, FR-010). Cada nota de critério é
// k/2 (k inteiro de 1 a 10), então a soma `h = Σ(2·nota)` é inteira e nenhuma conta usa ponto
// flutuante nem arredondamento do motor: o desempate (meio para cima) está escrito nas fórmulas.
// Puro e sem zod: vai ao navegador.
import type { Lang } from '../types';

export interface CriterionRef {
  id: string;
}

export type ScoreState = 'none' | 'partial' | 'complete';

export interface ProjectScore {
  state: ScoreState;
  /** Quantos critérios têm nota. */
  rated: number;
  /** N: quantos critérios a rubrica tem (vem do dado, nunca constante). */
  total: number;
  /** Média com 2 casas, em centésimos (438 = 4,38). Só no estado `complete`. */
  centis?: number;
  /** Meias estrelas preenchidas, de 1 a 10 (9 = 4,5 estrelas). Só no estado `complete`. */
  halfStars?: number;
}

/**
 * Estado e nota. Só `complete` (todos os N critérios avaliados) tem nota (Q-004): `none` e
 * `partial` ficam "sem nota", sem estrela e sem número.
 */
export function projectScore(
  scores: Readonly<Partial<Record<string, number>>> | undefined,
  criteria: readonly CriterionRef[],
): ProjectScore {
  const total = criteria.length;
  let rated = 0;
  let h = 0;

  for (const { id } of criteria) {
    const value = scores?.[id];

    if (value === undefined) continue;
    rated += 1;
    h += 2 * value;
  }

  if (rated === 0 || total === 0) return { state: 'none', rated: 0, total };
  if (rated < total) return { state: 'partial', rated, total };

  return {
    state: 'complete',
    rated,
    total,
    centis: Math.floor((100 * h + total) / (2 * total)),
    halfStars: Math.floor((2 * h + total) / (2 * total)),
  };
}

const separator = (lang: Lang) => (lang === 'pt' ? ',' : '.');

/** `438` vira `4,38` (PT) ou `4.38` (EN). */
export function formatScore(centis: number, lang: Lang): string {
  const whole = Math.floor(centis / 100);
  const fraction = centis % 100;

  return `${whole}${separator(lang)}${fraction < 10 ? '0' : ''}${fraction}`;
}

/** Nota de um critério com 1 casa: `4` vira `4,0` e `4.5` vira `4,5` (EN: ponto). */
export function formatCriterion(value: number, lang: Lang): string {
  const halves = 2 * value;

  return `${Math.floor(halves / 2)}${separator(lang)}${halves % 2 === 0 ? '0' : '5'}`;
}

/** Nota mínima de um critério para contar como aprovado (spec 014, FR-001). */
export const APPROVAL_MIN = 3;

export interface Approval {
  /** Critérios com nota `APPROVAL_MIN` ou mais. */
  approved: number;
  total: number;
  /** Porcentagem inteira, meio para cima. */
  percent: number;
}

/**
 * Aprovação (spec 014, FR-001): a fração dos critérios com nota 3 ou mais. Só existe com a nota
 * completa (todos os critérios avaliados); sem ela, `undefined`. Aritmética inteira.
 */
export function approval(
  scores: Readonly<Partial<Record<string, number>>> | undefined,
  criteria: readonly CriterionRef[],
): Approval | undefined {
  const total = criteria.length;

  if (total === 0) return undefined;

  let approved = 0;

  for (const { id } of criteria) {
    const value = scores?.[id];

    if (value === undefined) return undefined;
    if (value >= APPROVAL_MIN) approved += 1;
  }

  return { approved, total, percent: Math.floor((200 * approved + total) / (2 * total)) };
}

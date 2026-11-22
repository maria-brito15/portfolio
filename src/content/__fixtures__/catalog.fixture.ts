// EXEMPLOS para testar o catálogo (spec 005). Nada aqui é conteúdo da Duda e este arquivo não é
// registrado (sufixo `.fixture.ts`).
import type { ContentRubric } from '../schema/rubric';

const loc = (pt: string, en = pt) => ({ pt, en });

/** Rubrica de EXEMPLO com N critérios (padrão 4). */
export function makeExampleRubric(n = 4): ContentRubric {
  return {
    criteria: Array.from({ length: n }, (_, i) => ({
      id: `criterio-${i + 1}`,
      label: loc(`Critério ${i + 1}`, `Criterion ${i + 1}`),
    })),
    rule: loc(
      'EXEMPLO: média simples dos {n} critérios.',
      'EXAMPLE: simple average of the {n} criteria.',
    ),
  };
}

export const EXAMPLE_PROJECT_IDS = ['exemplo-a', 'exemplo-b', 'exemplo-c'] as const;

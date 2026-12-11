import type { Lang, Localized } from '../types';

/**
 * Lê o texto de um idioma e só dele. Se faltar, lança: nunca devolve a chave nem o texto do
 * outro idioma como reserva (FR-015, TD-005). A falta é barrada antes, na validação (FR-007).
 */
export function pick(text: Localized, lang: Lang): string {
  const value: unknown = text?.[lang];

  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      `texto ausente em "${lang}": o conteúdo deveria ter sido recusado na validação`,
    );
  }

  return value;
}

/**
 * Nome da competência no idioma pedido (spec 017, TD-002): o texto só (nome próprio de tecnologia)
 * vale para os dois idiomas; o objeto `{ pt, en }` passa por `pick`. Sem zod: vai ao navegador.
 */
export function skillName(skill: { name: string | Localized }, lang: Lang): string {
  return typeof skill.name === 'string' ? skill.name : pick(skill.name, lang);
}

import type { Lang } from '../types';

// Tempo de uso de uma competência a partir do ano de início do conteúdo (spec 003, FR-005): no próprio
// ano, "< 1 ano"; depois, "N+ anos". Sem ano, `null` (a página mostra só o nome, nada estimado).
// Mesma regra de `formatSince` de `src/data/skillTimeline.ts`, que fica com o terminal até a spec 009.
export function skillSince(
  since: number | undefined,
  lang: Lang,
  today = new Date(),
): string | null {
  if (since === undefined) return null;

  const years = today.getFullYear() - since;

  if (years <= 0) return lang === 'pt' ? '< 1 ano' : '< 1 yr';
  if (lang === 'pt') return `${years}+ ${years === 1 ? 'ano' : 'anos'}`;

  return `${years}+ ${years === 1 ? 'yr' : 'yrs'}`;
}

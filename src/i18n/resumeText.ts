// Textos de interface do currículo (spec 007, T2.1, T2.2). Ficam fora de `ui.ts` (mesma razão do
// `catalogText.ts` da 005: orçamento do chunk de entrada). O texto de CONTEÚDO vem de `src/content/`.
// A paridade PT/EN é testada em `resumeText.test.ts`.
import type { Lang } from '../types';

export const expandableText = {
  pt: { more: 'Mostrar mais', less: 'Mostrar menos' },
  en: { more: 'Show more', less: 'Show less' },
} as const satisfies Record<Lang, { more: string; less: string }>;

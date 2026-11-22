// Textos de interface do estudo de caso (spec 006, T4.1, TD-011, design §4): o que repete em todo
// caso (rótulo do bloco técnico, cabeçalho da tabela de decisões, botões). Ficam fora de `ui.ts` de
// propósito, como `catalogText.ts` (spec 005, TD-011): `ui.ts` está no chunk de entrada, que não pode
// crescer; este módulo só entra no chunk da página do caso. As chaves são as `case.*` da spec.
// Todo texto é IGUAL ao do código antigo (conferido contra o dourado em `caseText.test.ts`):
// nenhum texto novo. A paridade PT/EN é testada em `caseText.test.ts`.
import type { Lang } from '../types';

const text = {
  pt: {
    // Título do índice (`case.index`).
    index: 'Neste estudo de caso',
    // Título do escopo (`case.scope`).
    scope: 'Escopo deste material',
    // Rótulo do bloco técnico (`case.tech`).
    tech: 'Em termos técnicos',
    // Cabeçalho da tabela de decisões (`case.decisions.*`).
    decisions: { decision: 'Decisão', gain: 'Ganho', cost: 'Custo aceito' },
    // Botões (`case.back`, `case.talk`).
    back: '← Voltar aos projetos',
    talk: 'Vamos conversar sobre isso →',
  },
  en: {
    index: 'In this case study',
    scope: 'Scope of this material',
    tech: 'In technical terms',
    decisions: { decision: 'Decision', gain: 'Gain', cost: 'Cost accepted' },
    back: '← Back to projects',
    talk: "Let's talk about it →",
  },
} as const;

export type CaseText = (typeof text)[Lang];

export const caseText: Record<Lang, CaseText> = text;

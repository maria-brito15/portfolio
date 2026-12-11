// Forma dos arquivos dourados do estudo de caso (spec 006, T1.1). Movida de
// `scripts/freezeCaseGolden.test.ts` quando o congelador saiu com os componentes antigos (T6.1): os
// dourados ficam e continuam conferidos por `golden.test.ts` e `caseEquivalence.test.tsx`.
import type { Lang } from '../../types';

export interface GoldenFile {
  /** Commit em que o código antigo (os dois componentes) ainda existia. */
  commit: string;
  lang: Lang;
  /** Arquivo de origem do texto congelado (histórico: o arquivo não existe mais). */
  source: string;
  counts: Record<string, number>;
  lines: string[];
}

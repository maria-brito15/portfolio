// Textos de interface do catálogo de projetos (spec 005, T1.9). Ficam fora de `ui.ts` de propósito:
// `ui.ts` está no chunk de entrada, que não pode crescer mais que 0,5 KB (design TD-011); este módulo
// só entra nos chunks das duas páginas do catálogo. A paridade PT/EN é testada em `catalogText.test.ts`.
import type { Lang } from '../types';

const catalog = {
  // Catálogo de projetos (spec 005). O `h1` é o rótulo da rota; a introdução (`intro`) é texto da
  // Duda e só entra quando ela a escrever (T3.3: não existe aqui de propósito).
  pt: {
    // Sobretítulo do catálogo (spec 016, FR-013): rótulo de interface, não texto da Duda.
    kicker: 'Acervo',
    filtersTitle: 'Filtros',
    groups: { stack: 'Stack', year: 'Ano', type: 'Tipo' },
    caseStudy: 'Estudo de caso',
    clear: 'Limpar filtros',
    resultsTitle: 'Resultados',
    noFilter: 'nenhum filtro ativo',
    sortedNote: 'mais recentes primeiro',
    countAll: (n: number) => `${n} ${n === 1 ? 'projeto' : 'projetos'}`,
    countSome: (shown: number, total: number) =>
      `${shown} de ${total} ${total === 1 ? 'projeto' : 'projetos'}`,
    empty: 'Nenhum projeto combina com os filtros escolhidos.',
    orderUndetermined: (year: number) => `ordem entre os projetos de ${year} indeterminada`,
    // Spec 017: grupo e rótulo dos projetos sem data informada.
    undated: 'Sem data',
    orderUndeterminedUndated: 'ordem entre os projetos sem data indeterminada',
    unrated: 'sem nota',
    partial: (rated: number, total: number) => `${rated} de ${total} critérios avaliados`,
    rated: (score: string) => `nota ${score} de 5`,
    notRatedYet: 'ainda não avaliado',
    ratingTitle: 'Nota por critério',
    ratingAverage: (n: number) => `média de ${n} critérios`,
    rubricTitle: 'Como a nota é calculada',
    // Painel de nota (spec 014, FR-001).
    scoreTitle: 'Nota',
    outOf: 'de 5',
    approvalLabel: 'Aprovação',
    approvalText: (approved: number, total: number) =>
      `${approved} de ${total} critérios com nota 3 ou mais`,
    missing: (missing: number) =>
      `${missing} ${missing === 1 ? 'critério ainda sem nota' : 'critérios ainda sem nota'}`,
    posterScore: (score: string) => `nota ${score}`,
    breadcrumb: 'Trilha de navegação',
    sheetTitle: 'Ficha técnica',
    aboutTitle: 'Sinopse',
    versionsTitle: 'Cortes e versões',
    imagesTitle: 'Cenas',
    fields: {
      period: 'Período',
      stack: 'Stack',
      role: 'Papel',
      team: 'Equipe',
      status: 'Estado',
    },
    demo: 'Ver demonstração',
    repo: 'Código no repositório',
    readCase: 'Ler o estudo de caso',
    pageTitle: (name: string) => `${name}: projeto | Duda Brito`,
  },
  en: {
    kicker: 'Archive',
    filtersTitle: 'Filters',
    groups: { stack: 'Stack', year: 'Year', type: 'Type' },
    caseStudy: 'Case study',
    clear: 'Clear filters',
    resultsTitle: 'Results',
    noFilter: 'no active filter',
    sortedNote: 'newest first',
    countAll: (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`,
    countSome: (shown: number, total: number) =>
      `${shown} of ${total} ${total === 1 ? 'project' : 'projects'}`,
    empty: 'No project matches the chosen filters.',
    orderUndetermined: (year: number) => `order among ${year} projects undetermined`,
    undated: 'Undated',
    orderUndeterminedUndated: 'order among undated projects undetermined',
    unrated: 'unrated',
    partial: (rated: number, total: number) => `${rated} of ${total} criteria rated`,
    rated: (score: string) => `rated ${score} out of 5`,
    notRatedYet: 'not rated yet',
    ratingTitle: 'Rating by criterion',
    ratingAverage: (n: number) => `average of ${n} criteria`,
    rubricTitle: 'How the rating is calculated',
    // Score panel (spec 014, FR-001).
    scoreTitle: 'Rating',
    outOf: 'out of 5',
    approvalLabel: 'Approval',
    approvalText: (approved: number, total: number) =>
      `${approved} of ${total} criteria rated 3 or higher`,
    missing: (missing: number) =>
      `${missing} ${missing === 1 ? 'criterion not rated yet' : 'criteria not rated yet'}`,
    posterScore: (score: string) => `rated ${score}`,
    breadcrumb: 'Breadcrumb',
    sheetTitle: 'Technical sheet',
    aboutTitle: 'Synopsis',
    versionsTitle: 'Cuts and versions',
    imagesTitle: 'Stills',
    fields: {
      period: 'Period',
      stack: 'Stack',
      role: 'Role',
      team: 'Team',
      status: 'Status',
    },
    demo: 'View demo',
    repo: 'Code on the repository',
    readCase: 'Read the case study',
    pageTitle: (name: string) => `${name}: project | Duda Brito`,
  },
};

export type CatalogText = (typeof catalog)['pt'];

export const catalogText: Record<Lang, CatalogText> = catalog;

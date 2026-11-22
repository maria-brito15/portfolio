// Critérios públicos da nota dos projetos (spec 005, T3.1). Os quatro critérios e seus nomes em PT
// são os do mockup, aceitos pela Duda (requirements Q-001, 2026-11-19); os nomes em EN são os do
// design, aprovados por ela na mesma resposta. A regra segue as respostas dela (Q-002 e Q-004:
// média simples, 2 casas, "sem nota" até os critérios todos). `{n}` vira a quantidade de critérios.
// RECOMENDAÇÃO ADOTADA, A CONFIRMAR: a definição (`description`) de cada critério NÃO existe ainda,
// porque é texto que só a Duda escreve; enquanto ausente, a página mostra só o nome do critério.
import type { ContentRubric } from './schema/rubric';

export const rubric: ContentRubric = {
  criteria: [
    {
      id: 'code-clarity',
      label: { pt: 'Clareza do código', en: 'Code clarity' },
    },
    {
      id: 'tests-verification',
      label: { pt: 'Testes e verificação', en: 'Tests and verification' },
    },
    {
      id: 'a11y-performance',
      label: { pt: 'Acessibilidade e desempenho', en: 'Accessibility and performance' },
    },
    {
      id: 'real-use-impact',
      label: { pt: 'Uso real / impacto', en: 'Real use / impact' },
    },
  ],
  rule: {
    pt: 'A nota do projeto é a média simples dos {n} critérios, cada um de 0,5 a 5 em passos de 0,5. Enquanto os {n} não forem avaliados, o projeto aparece como sem nota.',
    en: "A project's rating is the simple average of the {n} criteria, each from 0.5 to 5 in steps of 0.5. Until all {n} are rated, the project shows as unrated.",
  },
};

import { render, screen } from '@testing-library/react';
import { projectScore } from '../../catalog/score';
import { catalogText } from '../../i18n/catalogText';
import ScorePanel from './ScorePanel';

// Spec 014, FR-001: o painel mostra número, estrelas e aprovação só com nota completa.
const rubric = {
  criteria: [
    { id: 'a', label: { pt: 'A', en: 'A' } },
    { id: 'b', label: { pt: 'B', en: 'B' } },
  ],
  rule: { pt: 'regra', en: 'rule' },
};

const panel = (scores: Partial<Record<string, number>> | undefined) =>
  render(
    <ScorePanel
      rubric={rubric}
      rating={{ scores, score: projectScore(scores, rubric.criteria) }}
      lang="pt"
      text={catalogText.pt}
    />,
  );

describe('ScorePanel', () => {
  it('sem nota: "sem nota", nenhum número e quantos critérios faltam', () => {
    panel(undefined);

    const aside = screen.getByRole('complementary', { name: 'Nota' });

    expect(aside).toHaveTextContent('sem nota');
    expect(aside).toHaveTextContent('2 critérios ainda sem nota');
    expect(aside).not.toHaveTextContent('%');
  });

  it('nota parcial também não mostra número', () => {
    panel({ a: 4 });
    expect(screen.getByRole('complementary')).toHaveTextContent('1 critério ainda sem nota');
  });

  it('nota completa: média, de 5 e aprovação calculada', () => {
    panel({ a: 4, b: 2.5 });

    const aside = screen.getByRole('complementary');

    expect(aside).toHaveTextContent('3,25 de 5');
    expect(aside).toHaveTextContent('50%');
    expect(aside).toHaveTextContent('1 de 2 critérios com nota 3 ou mais');
  });
});

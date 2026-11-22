import { render, screen, within } from '@testing-library/react';
import { projectScore } from '../../catalog/score';
import { makeExampleRubric } from '../../content/__fixtures__/catalog.fixture';
import { catalogText } from '../../i18n/catalogText';
import RubricExplainer, { ruleText } from './RubricExplainer';

// Rubricas e notas de EXEMPLO (não é conteúdo real).
const rating = (rubric: ReturnType<typeof makeExampleRubric>, scores?: Record<string, number>) => ({
  scores,
  score: projectScore(scores, rubric.criteria),
});

describe('RubricExplainer (forma catálogo)', () => {
  it('lista os critérios e a regra com {n} preenchido pelo dado', () => {
    const rubric = makeExampleRubric(4);

    render(<RubricExplainer rubric={rubric} lang="pt" text={catalogText.pt} />);
    expect(
      screen.getByRole('heading', { level: 2, name: catalogText.pt.rubricTitle }),
    ).toBeVisible();
    expect(screen.getAllByRole('term').map((t) => t.textContent)).toEqual([
      'Critério 1',
      'Critério 2',
      'Critério 3',
      'Critério 4',
    ]);
    expect(screen.getByText('EXEMPLO: média simples dos 4 critérios.')).toBeInTheDocument();
  });

  it('com 5 critérios o número da regra muda sem mexer no código', () => {
    const rubric = makeExampleRubric(5);

    render(<RubricExplainer rubric={rubric} lang="en" text={catalogText.en} />);
    expect(screen.getByText('EXAMPLE: simple average of the 5 criteria.')).toBeInTheDocument();
    expect(screen.getAllByRole('term')).toHaveLength(5);
    expect(ruleText(rubric, 'pt')).toContain('5 critérios');
  });

  it('mostra a definição só quando existe no dado', () => {
    const rubric = makeExampleRubric(2);

    rubric.criteria[0]!.description = { pt: 'Definição de exemplo', en: 'Example definition' };
    render(<RubricExplainer rubric={rubric} lang="pt" text={catalogText.pt} />);
    expect(screen.getAllByRole('definition')).toHaveLength(1);
    expect(screen.getByText('Definição de exemplo')).toBeInTheDocument();
  });
});

describe('RubricExplainer (forma projeto)', () => {
  const rubric = makeExampleRubric(4);

  it('completo: nota de cada critério, barra aria-hidden e nota final com estrelas', () => {
    const project = rating(rubric, {
      'criterio-1': 4,
      'criterio-2': 4.5,
      'criterio-3': 4,
      'criterio-4': 5,
    });
    const { container } = render(
      <RubricExplainer rubric={rubric} lang="pt" text={catalogText.pt} project={project} />,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: catalogText.pt.ratingTitle }),
    ).toBeVisible();
    expect(screen.getByRole('img', { name: 'nota 4,38 de 5' })).toBeInTheDocument();
    expect(screen.getByText('média de 4 critérios')).toBeInTheDocument();

    const items = screen.getAllByRole('listitem');

    expect(within(items[0]!).getByText('4,0')).toBeInTheDocument();
    expect(within(items[1]!).getByText('4,5')).toBeInTheDocument();
    expect(container.querySelectorAll('.rubric__bar[aria-hidden="true"]')).toHaveLength(4);
  });

  it('parcial 2 de 4: "sem nota", "ainda não avaliado" nos que faltam, sem média', () => {
    const project = rating(rubric, { 'criterio-1': 5, 'criterio-3': 3.5 });

    render(<RubricExplainer rubric={rubric} lang="pt" text={catalogText.pt} project={project} />);
    expect(
      screen.getByRole('img', { name: 'sem nota · 2 de 4 critérios avaliados' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('ainda não avaliado')).toHaveLength(2);
    expect(screen.queryByText(/média de/)).toBeNull();
  });

  it('sem notas: "sem nota", nenhum número e 4 critérios "ainda não avaliado"', () => {
    render(
      <RubricExplainer
        rubric={rubric}
        lang="en"
        text={catalogText.en}
        project={rating(rubric, undefined)}
      />,
    );
    expect(screen.getByRole('img', { name: 'unrated' })).toBeInTheDocument();
    expect(screen.getAllByText('not rated yet')).toHaveLength(4);
    expect(screen.getByRole('list').textContent).not.toMatch(/\d,\d|\d\.\d/);
  });
});

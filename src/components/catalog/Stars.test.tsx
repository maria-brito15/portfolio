import { render, screen } from '@testing-library/react';
import { projectScore } from '../../catalog/score';
import Stars, { StarSymbols, type StarsLabels } from './Stars';

const PT: StarsLabels = {
  unrated: 'sem nota',
  partial: (r, n) => `${r} de ${n} critérios avaliados`,
  rated: (x) => `nota ${x} de 5`,
};
const EN: StarsLabels = {
  unrated: 'unrated',
  partial: (r, n) => `${r} of ${n} criteria rated`,
  rated: (x) => `rated ${x} out of 5`,
};

const criteria = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
const complete = projectScore({ a: 4, b: 4.5, c: 4, d: 5 }, criteria);
const uses = (container: HTMLElement) =>
  [...container.querySelectorAll('use')].map((u) => u.getAttribute('href'));

describe('Stars', () => {
  it('completo: role="img" com "nota 4,38 de 5" e 4,5 estrelas (4 cheias, 1 meia)', () => {
    const { container } = render(<Stars score={complete} lang="pt" labels={PT} />);

    expect(screen.getByRole('img', { name: 'nota 4,38 de 5' })).toBeInTheDocument();
    expect(uses(container)).toEqual([
      '#star-full',
      '#star-full',
      '#star-full',
      '#star-full',
      '#star-half',
    ]);
    expect(container.querySelector('.stars__text')).toHaveTextContent('4,38');
  });

  it('EN usa ponto e o texto em inglês', () => {
    render(<Stars score={complete} lang="en" labels={EN} />);

    expect(screen.getByRole('img', { name: 'rated 4.38 out of 5' })).toBeInTheDocument();
  });

  it('empate 4,25 sobe para 4,5 estrelas; 4,125 fica em 4 estrelas e o número é exato', () => {
    const tie = projectScore({ a: 4, b: 4.5, c: 4, d: 4.5 }, criteria);
    const low = projectScore({ a: 4, b: 4, c: 4, d: 4.5 }, criteria);
    const a = render(<Stars score={tie} lang="pt" labels={PT} />);

    expect(uses(a.container).filter((h) => h === '#star-half')).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'nota 4,25 de 5' })).toBeInTheDocument();
    a.unmount();

    const b = render(<Stars score={low} lang="pt" labels={PT} />);

    expect(uses(b.container)).toEqual([
      '#star-full',
      '#star-full',
      '#star-full',
      '#star-full',
      '#star-empty',
    ]);
    expect(screen.getByRole('img', { name: 'nota 4,13 de 5' })).toBeInTheDocument();
  });

  it.each([0, 1, 2, 3])(
    'com %i de 4 critérios: "sem nota", nenhuma estrela cheia, nunca "0"',
    (n) => {
      const scores = Object.fromEntries(['a', 'b', 'c', 'd'].slice(0, n).map((id) => [id, 5]));
      const { container } = render(
        <Stars score={projectScore(scores, criteria)} lang="pt" labels={PT} />,
      );
      const label = container.querySelector('[role="img"]')!.getAttribute('aria-label')!;

      expect(label.startsWith('sem nota')).toBe(true);
      expect(uses(container)).toEqual(Array(5).fill('#star-empty'));
      expect(container.textContent).not.toMatch(/\b0\b/);
      expect(label).toBe(n === 0 ? 'sem nota' : `sem nota · ${n} de 4 critérios avaliados`);
    },
  );

  it('os símbolos existem uma vez por página (StarSymbols), nunca dentro de cada Stars', () => {
    const { container } = render(
      <>
        <StarSymbols />
        <Stars score={complete} lang="pt" labels={PT} />
        <Stars score={complete} lang="pt" labels={PT} />
      </>,
    );

    expect(container.querySelectorAll('symbol')).toHaveLength(3);
    expect([...container.querySelectorAll('symbol')].map((s) => s.id).sort()).toEqual([
      'star-empty',
      'star-full',
      'star-half',
    ]);
    expect(container.querySelector('svg.star-defs')).toHaveAttribute('aria-hidden', 'true');
  });
});

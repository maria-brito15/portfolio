import { formatCriterion, formatScore, projectScore } from './score';

const crit = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `c${i + 1}` }));
const scoresOf = (...values: (number | undefined)[]) =>
  Object.fromEntries(values.flatMap((v, i) => (v === undefined ? [] : [[`c${i + 1}`, v]])));

describe('projectScore', () => {
  it.each([
    // [notas, centis, meias estrelas]
    [[4, 4.5, 4, 5], 438, 9],
    [[4, 4.5, 4, 4.5], 425, 9], // 4,25: empate sobe (DQ-008)
    [[4, 4, 4, 4.5], 413, 8], // 4,125 -> 4,13 e 4 estrelas
    [[5, 5, 5, 5], 500, 10],
    [[0.5, 0.5, 0.5, 0.5], 50, 1],
  ] as const)('notas %j: centis %i e %i meias estrelas', (values, centis, halves) => {
    const result = projectScore(scoresOf(...values), crit(4));

    expect(result).toEqual({ state: 'complete', rated: 4, total: 4, centis, halfStars: halves });
  });

  it.each([0, 1, 2, 3])('com %i de 4 critérios não há nota nem estrela', (rated) => {
    const values = [5, 5, 5, 5].map((v, i) => (i < rated ? v : undefined));
    const result = projectScore(scoresOf(...values), crit(4));

    expect(result.state).toBe(rated === 0 ? 'none' : 'partial');
    expect(result.rated).toBe(rated);
    expect(result.total).toBe(4);
    expect(result).not.toHaveProperty('centis');
    expect(result).not.toHaveProperty('halfStars');
  });

  it('sem `scores` (undefined) é "none"', () => {
    expect(projectScore(undefined, crit(4))).toEqual({ state: 'none', rated: 0, total: 4 });
  });

  it('N vem do dado: N = 5 e N = 1', () => {
    expect(projectScore(scoresOf(4, 4, 4, 4), crit(5)).state).toBe('partial');
    expect(projectScore(scoresOf(4, 4, 4, 4, 5), crit(5))).toMatchObject({ centis: 420 });
    expect(projectScore(scoresOf(3.5), crit(1))).toMatchObject({
      state: 'complete',
      centis: 350,
      halfStars: 7,
    });
  });

  it('chave que não é critério não conta', () => {
    expect(projectScore({ c1: 5, fora: 5 }, crit(2))).toMatchObject({ state: 'partial', rated: 1 });
  });

  it('todas as 10^4 combinações de 4 notas batem com a referência em racionais, sem NaN', () => {
    const steps = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
    const criteria = crit(4);

    for (const a of steps)
      for (const b of steps)
        for (const c of steps)
          for (const d of steps) {
            const result = projectScore(scoresOf(a, b, c, d), criteria);
            // Referência: soma em meias (inteiro); média = h/8 em racionais.
            const h = 2 * (a + b + c + d);
            const centisRef = Math.floor((h * 100) / 8 + 0.5);
            const halfRef = Math.floor((h * 2) / 8 + 0.5);

            expect(result.centis).toBe(centisRef);
            expect(result.halfStars).toBe(halfRef);
            expect(Number.isNaN(result.centis)).toBe(false);
          }
  });
});

describe('formatação', () => {
  it('centis: vírgula em PT e ponto em EN, com 2 casas', () => {
    expect(formatScore(438, 'pt')).toBe('4,38');
    expect(formatScore(438, 'en')).toBe('4.38');
    expect(formatScore(405, 'pt')).toBe('4,05');
    expect(formatScore(500, 'pt')).toBe('5,00');
    expect(formatScore(50, 'en')).toBe('0.50');
  });

  it('critério com 1 casa', () => {
    expect(formatCriterion(4, 'pt')).toBe('4,0');
    expect(formatCriterion(4.5, 'pt')).toBe('4,5');
    expect(formatCriterion(0.5, 'en')).toBe('0.5');
    expect(formatCriterion(5, 'en')).toBe('5.0');
  });
});

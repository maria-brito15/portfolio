import { academics } from '../content/academics.content';
import { experienceGroups } from '../content/experiences.content';
import { projects } from '../content/projects.content';
import { yearActivities } from './academicYears';

describe('yearActivities (spec 007, T2.3)', () => {
  const years = yearActivities(academics.years, { projects, experienceGroups }, 'pt');

  it('anos do mais recente ao mais antigo', () => {
    expect(years.map((y) => y.year)).toEqual([2026, 2025]);
  });

  it('dentro do ano, o mês mais recente primeiro e o item sem mês por último', () => {
    expect(years[0]!.rows.map((r) => r.period)).toEqual([
      '02/2026',
      '01/2026',
      '01/2026',
      '2º semestre de 2026 – em andamento',
    ]);
    expect(years[1]!.rows.map((r) => r.period)).toEqual([
      '02/2025',
      '02/2025',
      '01/2025',
      '01/2025',
    ]);
  });

  it('cada item resolve a referência do conteúdo: nenhuma ficou de fora', () => {
    const declared = academics.years.reduce((sum, y) => sum + y.items.length, 0);

    expect(years.reduce((sum, y) => sum + y.rows.length, 0)).toBe(declared);
  });

  it('cada item fica no ano em que a data diz que ele pertence', () => {
    for (const year of years) for (const row of year.rows) expect(row.date.year).toBe(year.year);
  });

  it('projeto leva o id para o link de detalhe e experiência leva o tipo em texto', () => {
    const rows = years.flatMap((y) => y.rows);

    expect(rows.find((r) => r.kind === 'project')?.projectId).toBeDefined();
    expect(rows.filter((r) => r.kind !== 'project').every((r) => r.kindLabel)).toBe(true);
  });

  it('referência que não existe é ignorada (nunca inventa linha)', () => {
    const out = yearActivities(
      [{ year: 2026, items: [{ kind: 'project', id: 'nao-existe' }] }],
      { projects, experienceGroups },
      'en',
    );

    expect(out).toEqual([{ year: 2026, rows: [] }]);
  });
});

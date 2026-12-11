import type { ProjectDate } from '../types';
import { dateText, groupByYear, hasUndeterminedOrder } from './order';

// Projetos de EXEMPLO (não é conteúdo real): só `start` e um nome para identificar.
const p = (name: string, year: number, month?: number) => ({
  name,
  start: month === undefined ? { year } : ({ year, month } as ProjectDate),
});
const names = (items: { name: string }[]) => items.map((i) => i.name);

describe('groupByYear', () => {
  it('anos do mais recente ao mais antigo; nenhum projeto some', () => {
    const input = [p('a', 2024, 1), p('b', 2026, 3), p('c', 2025), p('d', 2026)];
    const groups = groupByYear(input);

    expect(groups.map((g) => g.year)).toEqual([2026, 2025, 2024]);
    expect(groups.flatMap((g) => names(g.items)).sort()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('com mês antes de sem mês; mais recente primeiro; sem mês na ordem do conteúdo', () => {
    const groups = groupByYear([
      p('sem1', 2026),
      p('jan', 2026, 1),
      p('sem2', 2026),
      p('out', 2026, 10),
    ]);

    expect(names(groups[0]!.items)).toEqual(['out', 'jan', 'sem1', 'sem2']);
  });

  it('meses iguais seguem a ordem do conteúdo', () => {
    const groups = groupByYear([p('x', 2025, 5), p('y', 2025, 5)]);

    expect(names(groups[0]!.items)).toEqual(['x', 'y']);
  });

  it('as 5 linhas da tabela da 001 (FR-013) para `indeterminate`', () => {
    // anos diferentes: nunca indeterminada (cada um em seu grupo)
    expect(groupByYear([p('a', 2025), p('b', 2026)]).map((g) => g.indeterminate)).toEqual([
      false,
      false,
    ]);
    // mesmo ano, meses diferentes: determinada
    expect(groupByYear([p('a', 2025, 1), p('b', 2025, 3)])[0]!.indeterminate).toBe(false);
    // mesmo ano, sem mês em um: indeterminada
    expect(groupByYear([p('a', 2025), p('b', 2025, 3)])[0]!.indeterminate).toBe(true);
    // mesmo ano, sem mês nos dois: indeterminada
    expect(groupByYear([p('a', 2025), p('b', 2025)])[0]!.indeterminate).toBe(true);
    // mesmo ano e mesmo mês: indeterminada
    expect(groupByYear([p('a', 2025, 4), p('b', 2025, 4)])[0]!.indeterminate).toBe(true);
  });

  it('um projeto só no ano nunca é indeterminado', () => {
    expect(groupByYear([p('a', 2025)])[0]!.indeterminate).toBe(false);
    expect(hasUndeterminedOrder([p('a', 2025)])).toBe(false);
  });

  it('a nota recalcula para o grupo visível (um só projeto sobra: sem nota)', () => {
    const all = [p('a', 2026), p('b', 2026, 2)];

    expect(groupByYear(all)[0]!.indeterminate).toBe(true);
    expect(groupByYear(all.slice(1))[0]!.indeterminate).toBe(false);
  });

  it('é estável: 100 execuções dão o mesmo resultado, sem mexer na entrada', () => {
    const input = [p('a', 2026), p('b', 2026, 2), p('c', 2026), p('d', 2025, 8), p('e', 2026, 2)];
    const snapshot = JSON.stringify(input);
    const first = JSON.stringify(groupByYear(input));

    for (let i = 0; i < 100; i += 1) expect(JSON.stringify(groupByYear(input))).toBe(first);
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  it('lista vazia dá nenhum grupo', () => {
    expect(groupByYear([])).toEqual([]);
  });
});

describe('dateText', () => {
  it('sem mês, só o ano; com mês, mês e ano no idioma', () => {
    expect(dateText(p('a', 2026), 'pt')).toBe('2026');
    expect(dateText(p('a', 2025, 2), 'pt')).toBe('fev/2025');
    expect(dateText(p('a', 2025, 2), 'en')).toBe('feb/2025');
  });

  it('o rótulo do dado vence', () => {
    const labeled = { ...p('a', 2026, 10), dateLabel: { pt: 'out/2026', en: 'oct/2026' } };

    expect(dateText(labeled, 'en')).toBe('oct/2026');
  });

  it('versões: "início → fim" só quando as duas datas existem e diferem', () => {
    const base = p('a', 2025, 2);

    expect(dateText({ ...base, versions: [{ date: { year: 2026, month: 1 } }] }, 'pt')).toBe(
      'fev/2025 → jan/2026',
    );
    expect(dateText({ ...base, versions: [{ date: { year: 2025, month: 2 } }] }, 'pt')).toBe(
      'fev/2025',
    );
    expect(dateText({ ...base, versions: [] }, 'pt')).toBe('fev/2025');
  });
});

// Spec 017 (TD-001): projeto sem data.
describe('projeto sem data', () => {
  const undated = (name: string): { name: string; start?: ProjectDate } => ({ name });

  it('vai para o grupo `null`, o último, na ordem do conteúdo; os datados não mudam', () => {
    const groups = groupByYear([undated('x'), p('a', 2025), undated('y'), p('b', 2026)]);

    expect(groups.map((g) => g.year)).toEqual([2026, 2025, null]);
    expect(names(groups.at(-1)!.items)).toEqual(['x', 'y']);
    expect(groups.at(-1)!.indeterminate).toBe(true);
  });

  it('um só sem data: ordem determinada; nenhum sem data: nenhum grupo `null`', () => {
    expect(groupByYear([undated('x'), p('a', 2025)]).at(-1)).toMatchObject({
      year: null,
      indeterminate: false,
    });
    expect(groupByYear([p('a', 2025)]).some((g) => g.year === null)).toBe(false);
  });

  it('dateText: sem data e sem rótulo é ausente (nunca um ano)', () => {
    expect(dateText({}, 'pt')).toBeUndefined();
    expect(dateText({}, 'en')).toBeUndefined();
  });
});

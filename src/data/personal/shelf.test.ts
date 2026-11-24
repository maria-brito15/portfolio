import { vi } from 'vitest';
import type { ProjectDate } from '../../types';
import { BOOK_STATES } from '../../content/schema/book';
import { SHELF_TONES } from '../../content/schema/shelf';
import { bookCounts, groupByYear, latestEdit, shelfTotals, STATES, toneFor, TONES } from './shelf';

interface Item {
  id: string;
  quando?: ProjectDate;
  nota?: number;
}

const dateOf = (item: Item) => item.quando;
const ids = (items: Item[]) => items.map((i) => i.id);

describe('groupByYear', () => {
  it('ano mais recente primeiro e "sem-data" por último', () => {
    const itens: Item[] = [
      { id: 'a' },
      { id: 'b', quando: { year: 2023, month: 1 } },
      { id: 'c', quando: { year: 2025, month: 1 } },
    ];
    const groups = groupByYear(itens, dateOf);

    expect(groups.map((g) => g.ano)).toEqual([2025, 2023, 'sem-data']);
    expect(ids(groups[2].itens)).toEqual(['a']);
  });

  it('mês maior primeiro, sem mês depois, e empate mantém a ordem do arquivo', () => {
    const itens: Item[] = [
      { id: 'sem1', quando: { year: 2024 } },
      { id: 'mar1', quando: { year: 2024, month: 3 } },
      { id: 'nov', quando: { year: 2024, month: 11 } },
      { id: 'mar2', quando: { year: 2024, month: 3 } },
      { id: 'sem2', quando: { year: 2024 } },
    ];

    expect(ids(groupByYear(itens, dateOf)[0].itens)).toEqual([
      'nov',
      'mar1',
      'mar2',
      'sem1',
      'sem2',
    ]);
  });

  it('ordemIndeterminada: falta mês ou meses iguais; meses distintos não', () => {
    const flag = (itens: Item[]) => groupByYear(itens, dateOf)[0].ordemIndeterminada;

    expect(flag([{ id: 'a', quando: { year: 2024, month: 5 } }])).toBe(false);
    expect(
      flag([
        { id: 'a', quando: { year: 2024, month: 5 } },
        { id: 'b', quando: { year: 2024, month: 2 } },
      ]),
    ).toBe(false);
    expect(
      flag([
        { id: 'a', quando: { year: 2024, month: 5 } },
        { id: 'b', quando: { year: 2024, month: 5 } },
      ]),
    ).toBe(true);
    expect(
      flag([
        { id: 'a', quando: { year: 2024, month: 5 } },
        { id: 'b', quando: { year: 2024 } },
      ]),
    ).toBe(true);
  });

  it('lista vazia dá nenhum grupo; só itens sem data dão um grupo "sem-data" na ordem do arquivo', () => {
    expect(groupByYear([], dateOf)).toEqual([]);

    const groups = groupByYear([{ id: 'x' }, { id: 'y' }], dateOf);

    expect(groups).toHaveLength(1);
    expect(groups[0].ano).toBe('sem-data');
    expect(ids(groups[0].itens)).toEqual(['x', 'y']);
  });
});

describe('shelfTotals', () => {
  it('sem nota, a média some (nunca 0)', () => {
    const totals = shelfTotals([{ id: 'a' }, { id: 'b' }], dateOf);

    expect(totals.total).toBe(2);
    expect(totals.comNota).toBe(0);
    expect('media' in totals).toBe(false);
  });

  it('média simples só das notas existentes', () => {
    const itens: Item[] = [{ id: 'a', nota: 4 }, { id: 'b', nota: 3 }, { id: 'c' }];
    const totals = shelfTotals(itens, dateOf);

    expect(totals.comNota).toBe(2);
    expect(totals.media).toBe(3.5);
  });

  it('anoRecente é o maior ano com data e conta os itens dele', () => {
    const itens: Item[] = [
      { id: 'a', quando: { year: 2022 } },
      { id: 'b', quando: { year: 2024, month: 1 } },
      { id: 'c', quando: { year: 2024 } },
      { id: 'd' },
    ];

    expect(shelfTotals(itens, dateOf)).toMatchObject({
      anoRecente: 2024,
      noAnoRecente: 2,
      total: 4,
    });
  });

  it('sem nenhuma data, anoRecente ausente e noAnoRecente 0', () => {
    const totals = shelfTotals([{ id: 'a' }], dateOf);

    expect('anoRecente' in totals).toBe(false);
    expect(totals.noAnoRecente).toBe(0);
  });

  it('anoRecente não olha o relógio: dois relógios falsos dão o mesmo resultado', () => {
    const itens: Item[] = [{ id: 'a', quando: { year: 2021 } }];

    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2030-06-01T00:00:00Z'));

      const a = shelfTotals(itens, dateOf);

      vi.setSystemTime(new Date('2001-01-01T00:00:00Z'));

      const b = shelfTotals(itens, dateOf);

      expect(a).toEqual(b);
      expect(a.anoRecente).toBe(2021);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('bookCounts', () => {
  it('conta por estado e traz os 4 estados, mesmo com 0', () => {
    expect(bookCounts([])).toEqual({ lendo: 0, lido: 0, 'quero-ler': 0, abandonado: 0 });
    expect(bookCounts([{ estado: 'lido' }, { estado: 'lido' }, { estado: 'lendo' }])).toEqual({
      lendo: 1,
      lido: 2,
      'quero-ler': 0,
      abandonado: 0,
    });
  });
});

describe('latestEdit', () => {
  it('maior editadoEm; lista vazia dá undefined', () => {
    expect(latestEdit([])).toBeUndefined();
    expect(
      latestEdit([
        { editadoEm: '2026-03-01' },
        { editadoEm: '2026-11-19' },
        { editadoEm: '2025-12-31' },
      ]),
    ).toBe('2026-11-19');
  });
});

describe('toneFor', () => {
  it('o tom do item vence', () => {
    expect(toneFor('qualquer', 'mint')).toBe('mint');
  });

  it('é estável para o mesmo slug e sempre um dos 6 tons', () => {
    for (const slug of ['parasita-2019', 'duna-2021', 'o-hobbit', 'a', 'b', 'c', 'd', 'e']) {
      expect(toneFor(slug)).toBe(toneFor(slug));
      expect(SHELF_TONES).toContain(toneFor(slug));
    }
  });

  it('depende só do slug: entrar item novo antes não muda a cor', () => {
    const before = ['x-1', 'y-2', 'z-3'].map((s) => toneFor(s));
    const after = ['novo-0', 'x-1', 'y-2', 'z-3'].map((s) => toneFor(s)).slice(1);

    expect(after).toEqual(before);
  });

  it('espalha: 60 slugs distintos usam mais de 3 tons', () => {
    const used = new Set(Array.from({ length: 60 }, (_, i) => toneFor(`filme-${i}`)));

    expect(used.size).toBeGreaterThan(3);
  });
});

describe('listas locais', () => {
  it('repetem exatamente as dos schemas (sem importar zod no navegador)', () => {
    expect([...TONES]).toEqual([...SHELF_TONES]);
    expect([...STATES]).toEqual([...BOOK_STATES]);
  });
});

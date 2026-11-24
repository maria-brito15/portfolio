import {
  featuredAlbum,
  formatDay,
  formatRating,
  formatSyncDate,
  groupByYearOf,
  latestPlay,
} from './curation';
import type { Album, Rating, TheaterVisit } from './types';

const mockAlbums: Album[] = [
  { id: 'a1', title: 'D1', artist: 'X', inRotation: true },
  { id: 'a2', title: 'D2', artist: 'X', inRotation: true },
  { id: 'a3', title: 'D3', artist: 'X' },
];

const mockVisits: TheaterVisit[] = [
  { id: 'v1', title: 'P1', date: '2026-10-18' },
  { id: 'v2', title: 'P2', date: '2026-03-02' },
  { id: 'v3', title: 'P3', date: '2025-11-20' },
  { id: 'v4', title: 'P4' },
  { id: 'v5', title: 'P5' },
];

describe('destaques do hub', () => {
  it('disco em destaque: o primeiro em rotação; sem rotação, o primeiro da lista', () => {
    expect(featuredAlbum(mockAlbums)?.id).toBe('a1');

    const none = mockAlbums.map((a) => ({ ...a, inRotation: undefined }));

    expect(featuredAlbum(none)?.id).toBe('a1');
    expect(featuredAlbum([])).toBeUndefined();
  });

  it('última peça: a de data mais recente; peça sem data nunca é a última', () => {
    expect(latestPlay(mockVisits)?.id).toBe('v1');
    expect(latestPlay(mockVisits.filter((v) => !v.date))).toBeUndefined();
    expect(latestPlay([])).toBeUndefined();
  });
});

describe('formatRating', () => {
  it.each<[Rating, string, string, string]>([
    [0.5, '½', '0,5 de 5', '0.5 out of 5'],
    [3, '★★★', '3 de 5', '3 out of 5'],
    [3.5, '★★★½', '3,5 de 5', '3.5 out of 5'],
    [5, '★★★★★', '5 de 5', '5 out of 5'],
  ])('%s', (rating, stars, pt, en) => {
    expect(formatRating(rating, 'pt')).toEqual({ stars, label: pt });
    expect(formatRating(rating, 'en')).toEqual({ stars, label: en });
  });
});

describe('groupByYearOf', () => {
  it('agrupa por ano da data escolhida, do mais recente ao mais antigo, sem data por último', () => {
    const groups = groupByYearOf(mockVisits, (v) => v.date);

    expect(groups.map((g) => g.key)).toEqual(['2026', '2025', 'undated']);
    expect(groups[0].items.map((v) => v.id)).toEqual(['v1', 'v2']);
    expect(groups[2].items.map((v) => v.id)).toEqual(['v4', 'v5']);
  });

  it('data fora do formato vai ao grupo "undated"; nada some; lista vazia dá nenhum grupo', () => {
    const input = [{ d: '26-01' }, { d: '2026-13-01' }, { d: '2026-01-02' }, {}];
    const groups = groupByYearOf(input, (i) => (i as { d?: string }).d);

    expect(groups.map((g) => g.key)).toEqual(['2026', 'undated']);
    expect(groups.flatMap((g) => g.items)).toHaveLength(input.length);
    expect(groupByYearOf([], () => undefined)).toEqual([]);
  });
});

describe('formatDay (teatro e terminal)', () => {
  it('o dia exibido é o do texto, sem deslocamento de fuso', () => {
    expect(formatDay('2026-11-07', 'pt')).toMatch(/^07.*nov/);
    expect(formatDay('2026-11-07', 'en')).toMatch(/Nov.*07|07.*Nov/);
    expect(formatDay('2026-01-01', 'pt')).toMatch(/^01.*jan/);
  });

  it('formato inválido devolve vazio', () => {
    for (const bad of ['', 'ontem', '2026-13-01', '2026-02-30x', '07/11/2026'])
      expect(formatDay(bad, 'pt'), bad).toBe('');
  });
});

describe('formatSyncDate', () => {
  const iso = '2026-11-13T12:00:00.000Z';

  it('formata no idioma, no fuso pedido', () => {
    expect(formatSyncDate(iso, 'pt', 'UTC')).toMatch(/13.*nov.*2026.*12:00/);
    expect(formatSyncDate(iso, 'en', 'UTC')).toMatch(/Nov 13, 2026.*12:00/);
  });

  it('data inválida vira texto vazio', () => {
    expect(formatSyncDate('ontem', 'pt')).toBe('');
    expect(formatSyncDate('', 'en')).toBe('');
  });

  it('sem hora: só a data, no fuso pedido', () => {
    const date = formatSyncDate('2026-11-11', 'pt', 'UTC', false);

    expect(date).toMatch(/11.*nov.*2026/);
    expect(date).not.toMatch(/\d{1,2}:\d{2}/);
  });
});

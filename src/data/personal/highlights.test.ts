import { currentBook, featuredAlbum, latestFilm, latestPlay } from './highlights';
import { formatSyncDate, groupByYearOf } from './review';
import type { Album, Book, FilmDiaryEntry, TheaterVisit } from './types';

const provenance = { source: 'mock', fetchedAt: '2026-11-13T12:00:00.000Z' } as const;

const mockBooks: Book[] = [
  { id: 'mock:book-1', title: 'L1', authors: ['A'], status: 'reading', provenance },
  { id: 'mock:book-2', title: 'L2', authors: ['A'], status: 'read', provenance },
  { id: 'mock:book-3', title: 'L3', authors: ['A'], status: 'paused', provenance },
];

const film = (id: string, watchedDate?: string): FilmDiaryEntry => ({
  id,
  kind: 'movie',
  title: id,
  watchedDate,
  rewatch: false,
  liked: false,
  reviewUrl: 'https://letterboxd.com/',
  provenance,
});

const mockFilms = [
  film('mock:film-1', '2026-11-07'),
  film('mock:film-2', '2026-09-30'),
  film('mock:film-3'),
];

const mockAlbums: Album[] = [
  { id: 'mock:album-1', title: 'D1', artist: 'X', inRotation: true },
  { id: 'mock:album-2', title: 'D2', artist: 'X', inRotation: true },
  { id: 'mock:album-3', title: 'D3', artist: 'X' },
];

const mockVisits: TheaterVisit[] = [
  { id: 'mock:visit-1', title: 'P1', date: '2026-10-18' },
  { id: 'mock:visit-2', title: 'P2', date: '2026-03-02' },
  { id: 'mock:visit-3', title: 'P3', date: '2025-11-20' },
  { id: 'mock:visit-4', title: 'P4' },
  { id: 'mock:visit-5', title: 'P5' },
];

describe('destaques do hub (CL-20)', () => {
  it('livro de agora: o que está "lendo"; sem ele, nada (pausado não conta)', () => {
    expect(currentBook(mockBooks)?.id).toBe('mock:book-1');
    expect(currentBook(mockBooks.filter((b) => b.status !== 'reading'))).toBeUndefined();
    expect(currentBook([])).toBeUndefined();
  });

  it('último filme: o de data mais recente; entrada sem data nunca é a última', () => {
    expect(latestFilm(mockFilms)?.id).toBe('mock:film-1');
    expect(latestFilm(mockFilms.filter((f) => f.watchedDate === undefined))).toBeUndefined();
    expect(latestFilm([])).toBeUndefined();
  });

  it('disco em destaque: o primeiro em rotação; sem rotação, o primeiro da lista', () => {
    expect(featuredAlbum(mockAlbums)?.id).toBe('mock:album-1');

    const none = mockAlbums.map((a) => ({ ...a, inRotation: undefined }));

    expect(featuredAlbum(none)?.id).toBe('mock:album-1');
    expect(featuredAlbum([])).toBeUndefined();
  });

  it('última peça: a de data mais recente; peça sem data nunca é a última', () => {
    expect(latestPlay(mockVisits)?.id).toBe('mock:visit-1');
    expect(latestPlay(mockVisits.filter((v) => !v.date))).toBeUndefined();
    expect(latestPlay([])).toBeUndefined();
  });
});

describe('groupByYearOf (CL-24)', () => {
  it('agrupa por ano da data escolhida, do mais recente ao mais antigo, sem data por último', () => {
    const groups = groupByYearOf(mockVisits, (v) => v.date);

    expect(groups.map((g) => g.key)).toEqual(['2026', '2025', 'undated']);
    expect(groups[0].items.map((v) => v.id)).toEqual(['mock:visit-1', 'mock:visit-2']);
    expect(groups[2].items.map((v) => v.id)).toEqual(['mock:visit-4', 'mock:visit-5']);
  });
});

describe('formatSyncDate sem hora (dado manual)', () => {
  it('só a data, no fuso pedido', () => {
    const date = formatSyncDate('2026-11-11', 'pt', 'UTC', false);

    expect(date).toMatch(/11.*nov.*2026/);
    expect(date).not.toMatch(/\d{1,2}:\d{2}/);
    expect(formatSyncDate('2026-11-11', 'pt', 'UTC')).toMatch(/\d{1,2}:\d{2}/);
  });
});

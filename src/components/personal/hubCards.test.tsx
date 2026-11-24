import { lastFinishedBook, recentFilms } from '../../data/personal/highlights';
import type { Book, FilmDiaryEntry } from '../../data/personal/types';

const MOCK_FETCHED_AT = '2026-11-13T12:00:00.000Z';

const watched = (id: string, watchedDate?: string): FilmDiaryEntry => ({
  id,
  kind: 'movie',
  title: id,
  rewatch: false,
  liked: false,
  reviewUrl: 'https://letterboxd.com/',
  watchedDate,
  provenance: { source: 'mock', fetchedAt: MOCK_FETCHED_AT },
});

const mockFilms = [
  watched('f1', '2026-11-07'),
  watched('f2', '2026-11-07'),
  watched('f3', '2026-09-30'),
  watched('f4', '2026-08-29'),
  watched('f5'),
];

describe('destaques do hub', () => {
  it('recentFilms: só com data, do mais recente ao mais antigo, no máximo 3', () => {
    const films = recentFilms(mockFilms);

    expect(films.length).toBeLessThanOrEqual(3);
    expect(films.every((f) => f.watchedDate)).toBe(true);
    expect(films.map((f) => f.watchedDate)).toEqual(
      [...films.map((f) => f.watchedDate)].sort().reverse(),
    );
    expect(recentFilms([])).toEqual([]);
  });

  it('lastFinishedBook: o término mais recente; sem data de término, nenhum', () => {
    const book = (id: string, over: Partial<Book>): Book => ({
      id,
      title: id,
      authors: [],
      status: 'read',
      provenance: { source: 'mock', fetchedAt: MOCK_FETCHED_AT },
      ...over,
    });

    expect(
      lastFinishedBook([
        book('a', { finishedAt: '2026-01-05' }),
        book('b', { finishedAt: '2026-03-01' }),
        book('c', {}),
        book('d', { status: 'reading', finishedAt: '2026-09-01' }),
      ])?.id,
    ).toBe('b');
    expect(lastFinishedBook([book('c', {})])).toBeUndefined();
  });
});

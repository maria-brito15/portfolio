import { filmsPerYear, posterWall } from '../../data/personal/stats';
import type { FilmDiaryEntry } from '../../data/personal/types';

const MOCK_FETCHED_AT = '2026-11-13T12:00:00.000Z';

const film = (over: Partial<FilmDiaryEntry> = {}): FilmDiaryEntry => ({
  id: 'lb:watch-1',
  kind: 'movie',
  title: 'Filme de teste',
  year: 2026,
  watchedDate: '2026-11-07',
  rewatch: false,
  reviewUrl: 'https://letterboxd.com/dudapbrt/film/x/',
  provenance: {
    source: 'letterboxd',
    url: 'https://letterboxd.com/dudapbrt/film/x/',
    fetchedAt: MOCK_FETCHED_AT,
  },
  ...over,
});

afterEach(() => window.history.replaceState(null, '', '/'));

describe('estatísticas e parede de pôsteres (funções puras)', () => {
  it('exibições por ano: do mais recente ao mais antigo, sem as entradas sem data', () => {
    expect(
      filmsPerYear([
        film({ id: 'a', watchedDate: '2026-01-01' }),
        film({ id: 'b', watchedDate: '2025-05-05' }),
        film({ id: 'c', watchedDate: '2026-02-02' }),
        film({ id: 'd', watchedDate: undefined }),
      ]),
    ).toEqual([
      { year: 2026, count: 2 },
      { year: 2025, count: 1 },
    ]);
  });

  it('parede: só filmes com pôster, sem repetir o revisto, limitada', () => {
    const poster = 'https://image.tmdb.org/t/p/w342/a.jpg';
    const wall = posterWall(
      [
        film({ id: '1', tmdbId: 5, posterUrl: poster }),
        film({ id: '2', tmdbId: 5, posterUrl: poster, rewatch: true }),
        film({ id: '3', tmdbId: 6 }),
        film({ id: '4', tmdbId: 7, posterUrl: poster }),
      ],
      2,
    );

    expect(wall.map((f) => f.id)).toEqual(['1', '4']);
  });
});

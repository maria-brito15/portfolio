import { filmsPerYear, posterWall } from '../../data/personal/stats';
import type { FilmDiaryEntry } from '../../data/personal/types';
import { FILMS_ENDPOINT, liveFilmsSource } from '../../services/integrations/letterboxd/live';
import { parseFilmFeed } from '../../services/integrations/letterboxd/parse';
import { MOCK_FETCHED_AT } from '../../services/integrations/source';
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

describe('cliente do navegador', () => {
  const body = (items: unknown[], over: object = {}) => ({
    items,
    updatedAt: '2026-11-14T12:00:00.000Z',
    stale: false,
    source: 'letterboxd',
    ...over,
  });
  const valid = {
    id: 'lb:watch-1',
    kind: 'movie',
    title: 'Wildwood',
    year: 2026,
    watchedDate: '2026-11-07',
    rewatch: false,
    rating: 3.5,
    liked: false,
    reviewUrl: 'https://letterboxd.com/dudapbrt/film/wildwood-2026/',
    posterUrl: 'https://image.tmdb.org/t/p/w342/a.jpg',
    provenance: { source: 'letterboxd', fetchedAt: '2026-11-14T12:00:00Z' },
  };

  it('valida o contrato; descarta item ruim, pôster http e nota fora da escala', () => {
    const parsed = parseFilmFeed(
      body([
        valid,
        { ...valid, id: 'x', posterUrl: 'http://x.test/a.jpg', rating: 9 },
        { ...valid, id: 'y', reviewUrl: 'javascript:alert(1)' },
        { id: 'z' },
      ]),
    )!;

    expect(parsed.items.map((i) => i.id)).toEqual(['lb:watch-1', 'x']);
    expect(parsed.items[1]).toMatchObject({ posterUrl: undefined, rating: undefined });
    expect(parseFilmFeed({ items: 'x' })).toBeUndefined();
    expect(parseFilmFeed(body([], { stale: 'sim' }))).toBeUndefined();
  });

  it('publish: false descarta a resenha mesmo que o servidor a mande', () => {
    const parsed = parseFilmFeed(body([{ ...valid, review: 'segredo', publish: false }]))!;

    expect(parsed.items[0].review).toBeUndefined();
  });

  it('lê /api/personal/films; erro HTTP e corpo fora do contrato rejeitam', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    fetchSpy.mockResolvedValueOnce(Response.json(body([valid])));
    expect((await liveFilmsSource.load()).items).toHaveLength(1);
    expect(fetchSpy.mock.calls[0][0]).toBe(FILMS_ENDPOINT);

    fetchSpy.mockResolvedValueOnce(new Response('', { status: 503 }));
    await expect(liveFilmsSource.load()).rejects.toThrow();
    fetchSpy.mockResolvedValueOnce(Response.json({ oi: 1 }));
    await expect(liveFilmsSource.load()).rejects.toThrow();
    fetchSpy.mockRestore();
  });
});

import { editorialNumber } from './editorial';
import { filmStats, formatAverage, readingStats } from './stats';
import type { Book, FilmDiaryEntry } from './types';

const book = (over: Partial<Book>): Book => ({
  id: 'x',
  title: 'L',
  authors: ['A'],
  status: 'read',
  provenance: { source: 'mock', fetchedAt: '2026-11-13T12:00:00Z' },
  ...over,
});

const film = (over: Partial<FilmDiaryEntry>): FilmDiaryEntry => ({
  id: 'x',
  kind: 'movie',
  title: 'F',
  rewatch: false,
  liked: false,
  reviewUrl: 'https://letterboxd.com/',
  provenance: { source: 'mock', fetchedAt: '2026-11-13T12:00:00Z' },
  ...over,
});

const mockBooks: Book[] = [
  book({ id: 'b1', status: 'reading', pages: 412, startedAt: '2026-10-28' }),
  book({ id: 'b2', pages: 288, rating: 4.5, startedAt: '2026-08-30', finishedAt: '2026-09-14' }),
  book({ id: 'b3', pages: 176, rating: 3, finishedAt: '2025-12-30' }),
  book({ id: 'b4', rating: 5 }),
  book({ id: 'b5', status: 'want' }),
  book({ id: 'b6', status: 'want', pages: 540 }),
  book({ id: 'b7', status: 'paused', pages: 330, startedAt: '2026-06-02' }),
  book({ id: 'b8', status: 'dnf', pages: 902, rating: 1.5, startedAt: '2026-03-10' }),
];

const mockFilms: FilmDiaryEntry[] = [
  film({ id: 'f1', watchedDate: '2026-11-07', rating: 3.5, liked: true }),
  film({ id: 'f2', watchedDate: '2026-11-07', rating: 5, rewatch: true, liked: true }),
  film({ id: 'f3', watchedDate: '2026-09-30', rating: 4, rewatch: true }),
  film({ id: 'f4', watchedDate: '2026-08-29' }),
  film({ id: 'f5', kind: 'tv', watchedDate: '2026-08-15', rating: 5, liked: true }),
  film({ id: 'f6', watchedDate: '2026-08-15', rating: 1.5 }),
  film({ id: 'f7', rating: 2 }),
  film({ id: 'f8', watchedDate: '2025-12-31', rating: 0.5 }),
];

describe('readingStats (ReadingStats)', () => {
  it('recorta no ano do término mais recente e conta lendo e quero ler no total', () => {
    expect(readingStats(mockBooks)).toEqual({
      year: 2026,
      booksRead: 1,
      pagesRead: 288,
      averageRating: 4.5,
      currentlyReading: 1,
      wantToRead: 2,
    });
  });

  it('sem páginas ou sem nota: campo ausente, nunca zero', () => {
    const stats = readingStats([book({ finishedAt: '2026-01-01' })]);

    expect(stats.booksRead).toBe(1);
    expect(stats.pagesRead).toBeUndefined();
    expect(stats.averageRating).toBeUndefined();
  });

  it('livros lidos sem nenhuma data valem todos, sem ano', () => {
    const stats = readingStats([book({ pages: 100, rating: 4 }), book({ pages: 50, rating: 3 })]);

    expect(stats).toMatchObject({
      year: undefined,
      booksRead: 2,
      pagesRead: 150,
      averageRating: 3.5,
    });
  });

  it('lista vazia: tudo zero ou ausente, sem erro', () => {
    expect(readingStats([])).toEqual({
      year: undefined,
      booksRead: 0,
      pagesRead: undefined,
      averageRating: undefined,
      currentlyReading: 0,
      wantToRead: 0,
    });
  });

  it('abandonados e pausados não entram nas contas de lidos', () => {
    const stats = readingStats([book({ status: 'dnf', finishedAt: '2026-05-01', pages: 900 })]);

    expect(stats.booksRead).toBe(0);
  });
});

describe('filmStats (FilmStats)', () => {
  it('recorta no ano da exibição mais recente', () => {
    expect(filmStats(mockFilms)).toEqual({
      year: 2026,
      filmsWatched: 6,
      rewatches: 2,
      liked: 3,
      averageRating: (3.5 + 5 + 4 + 5 + 1.5) / 5,
    });
  });

  it('média só das notas existentes; sem nota nenhuma, ausente', () => {
    expect(filmStats([film({ watchedDate: '2026-01-02' })]).averageRating).toBeUndefined();
  });

  it('sem nenhuma data, vale tudo e o ano é ausente', () => {
    expect(filmStats([film({}), film({ rewatch: true })])).toMatchObject({
      year: undefined,
      filmsWatched: 2,
      rewatches: 1,
    });
  });

  it('lista vazia', () => {
    expect(filmStats([])).toEqual({
      year: undefined,
      filmsWatched: 0,
      rewatches: 0,
      liked: 0,
      averageRating: undefined,
    });
  });
});

describe('formatAverage', () => {
  it('uma casa decimal, com vírgula em português', () => {
    expect(formatAverage(3.94, 'pt')).toBe('3,9');
    expect(formatAverage(3.94, 'en')).toBe('3.9');
    expect(formatAverage(4, 'pt')).toBe('4,0');
  });

  it('sem média, travessão', () => {
    expect(formatAverage(undefined, 'pt')).toBe('—');
  });
});

describe('numeração editorial (001 a 005)', () => {
  it('o hub é 001 e as seções seguem a ordem das rotas', () => {
    const ids = ['pessoal', 'pessoal-livros', 'pessoal-filmes', 'pessoal-musica', 'pessoal-teatro'];

    expect(ids.map(editorialNumber)).toEqual(['001', '002', '003', '004', '005']);
  });

  it('rota fora do espaço não tem número', () => {
    expect(editorialNumber('sobre')).toBeUndefined();
  });
});

import { favoriteBooks, readingActivity } from '../../data/personal/stats';
import type { Book } from '../../data/personal/types';
import { MOCK_FETCHED_AT } from '../../services/integrations/source';

const book = (over: Partial<Book> = {}): Book => ({
  id: 'hc:1',
  title: 'Livro de teste',
  authors: ['Autora'],
  status: 'read',
  provenance: {
    source: 'hardcover',
    url: 'https://hardcover.app/books/x',
    fetchedAt: MOCK_FETCHED_AT,
  },
  ...over,
});

describe('readingActivity e favoriteBooks (funções puras)', () => {
  it('atividade: livros terminados por mês, do mais recente ao mais antigo, com as páginas', () => {
    const months = readingActivity([
      book({ id: 'a', finishedAt: '2026-09-02', pages: 100 }),
      book({ id: 'b', finishedAt: '2026-09-20', pages: 50 }),
      book({ id: 'c', finishedAt: '2026-07-01' }),
      book({ id: 'd', finishedAt: '2025-12-31', pages: 10 }),
    ]);

    expect(months).toEqual([
      { month: '2026-09', books: 2, pages: 150 },
      { month: '2026-07', books: 1, pages: undefined },
      { month: '2025-12', books: 1, pages: 10 },
    ]);
  });

  it('atividade: só livro lido e com data; limita os meses; vazio dá vazio', () => {
    expect(
      readingActivity([
        book({ status: 'reading', finishedAt: '2026-01-01' }),
        book({ id: 'x' }),
        book({ id: 'y', status: 'dnf', finishedAt: '2026-02-01' }),
      ]),
    ).toEqual([]);

    const many = Array.from({ length: 10 }, (_, i) =>
      book({ id: `m${i}`, finishedAt: `2026-${String(i + 1).padStart(2, '0')}-10` }),
    );

    expect(readingActivity(many)).toHaveLength(6);
    expect(readingActivity(many, 3).map((m) => m.month)).toEqual(['2026-10', '2026-09', '2026-08']);
    expect(readingActivity([])).toEqual([]);
  });

  it('favoritos: só nota 5, o término mais recente primeiro, com limite', () => {
    const books = [
      book({ id: 'a', rating: 5, finishedAt: '2025-01-01' }),
      book({ id: 'b', rating: 4.5, finishedAt: '2026-01-01' }),
      book({ id: 'c', rating: 5, finishedAt: '2026-05-01' }),
      book({ id: 'd', rating: 5 }),
    ];

    expect(favoriteBooks(books).map((b) => b.id)).toEqual(['c', 'a', 'd']);
    expect(favoriteBooks(books, 1).map((b) => b.id)).toEqual(['c']);
    expect(favoriteBooks([book({ rating: 4 })])).toEqual([]);
  });
});

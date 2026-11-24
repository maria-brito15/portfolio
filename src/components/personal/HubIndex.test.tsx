import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ContentBook, ContentBookShelf } from '../../content/schema/book';
import type { ContentFilm, ContentFilmShelf } from '../../content/schema/film';
import type { Album, TheaterVisit } from '../../data/personal/types';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import HubIndex from './HubIndex';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

// Dados de exemplo só para o teste (nunca em src/content/).
const film = (n: number, over: Partial<ContentFilm> = {}): ContentFilm => ({
  slug: `exemplo-${n}`,
  titulo: `Filme de exemplo ${n}`,
  ano: 2020,
  editadoEm: '2026-11-01',
  ...over,
});
const book = (n: number, over: Partial<ContentBook> = {}): ContentBook => ({
  slug: `exemplo-${n}`,
  titulo: `Livro de exemplo ${n}`,
  autores: ['Autora de exemplo'],
  estado: 'lido',
  editadoEm: '2026-11-01',
  ...over,
});

const emptyFilms: ContentFilmShelf = { historicoCompleto: false, itens: [] };
const emptyBooks: ContentBookShelf = { historicoCompleto: false, itens: [] };
const noAlbums: Album[] = [];
const noPlays: TheaterVisit[] = [];

const filmsWith = (...itens: ContentFilm[]): ContentFilmShelf => ({
  historicoCompleto: false,
  itens,
});
const booksWith = (...itens: ContentBook[]): ContentBookShelf => ({
  historicoCompleto: false,
  itens,
});

afterEach(() => window.history.replaceState(null, '', '/'));

describe('HubIndex (008, T3.5)', () => {
  it('0 prateleiras cheias: nenhum cartão e nenhum texto inventado', () => {
    const { container } = render(
      <HubIndex films={emptyFilms} books={emptyBooks} albums={noAlbums} plays={noPlays} />,
      { wrapper },
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('1 prateleira cheia (filmes): só o cartão de filmes, com o total e o rótulo', () => {
    render(
      <HubIndex
        films={filmsWith(
          film(1, { assistidoEm: { year: 2025, month: 3 } }),
          film(2, { assistidoEm: { year: 2024 } }),
        )}
        books={emptyBooks}
        albums={noAlbums}
        plays={noPlays}
      />,
      { wrapper },
    );

    const links = screen.getAllByRole('link');

    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/pessoal/filmes']);
    expect(links[0]).toHaveTextContent('01');
    expect(links[0]).toHaveTextContent('2 itens registrados · 1 item registrado em 2025');
    expect(screen.queryByText('Lendo agora')).not.toBeInTheDocument();
  });

  it('2 prateleiras cheias: livros e filmes, nessa ordem, com "lendo agora" e "desde mmm/aaaa"', () => {
    render(
      <HubIndex
        films={filmsWith(film(1))}
        books={booksWith(
          book(1, { estado: 'lendo', iniciadoEm: { year: 2026, month: 10 } }),
          book(2),
        )}
        albums={noAlbums}
        plays={noPlays}
      />,
      { wrapper },
    );

    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/pessoal/livros',
      '/pessoal/filmes',
    ]);
    expect(screen.getByText('Lendo agora').parentElement).toHaveTextContent(
      /Lendo agora Livro de exemplo 1, lendo desde .*2026/,
    );
    expect(screen.getAllByRole('link')[0]).toHaveTextContent('2 itens registrados');
    expect(screen.getAllByRole('link')[1]).toHaveTextContent('1 item registrado');
  });

  it('livro `lendo` sem `iniciadoEm` (o schema recusa) mostra só o título; sem `lendo`, sem destaque', () => {
    const { rerender } = render(
      <HubIndex
        films={emptyFilms}
        books={booksWith(book(1, { estado: 'lendo' }))}
        albums={noAlbums}
        plays={noPlays}
      />,
      { wrapper },
    );

    expect(screen.getByText('Lendo agora').parentElement).toHaveTextContent(
      /^Lendo agora Livro de exemplo 1$/,
    );

    rerender(
      <HubIndex films={emptyFilms} books={booksWith(book(1))} albums={noAlbums} plays={noPlays} />,
    );
    expect(screen.queryByText('Lendo agora')).not.toBeInTheDocument();
  });

  it('com `historicoCompleto: true` usa "N filmes" e "N livros", não "itens registrados"', () => {
    render(
      <HubIndex
        films={{ historicoCompleto: true, itens: [film(1), film(2)] }}
        books={{ historicoCompleto: true, itens: [book(1)] }}
        albums={noAlbums}
        plays={noPlays}
      />,
      { wrapper },
    );

    expect(screen.getAllByRole('link')[0]).toHaveTextContent('1 livro');
    expect(screen.getAllByRole('link')[1]).toHaveTextContent('2 filmes');
    expect(screen.queryByText(/registrado/)).not.toBeInTheDocument();
  });

  it('em inglês: "items logged" e "reading since"', () => {
    window.history.replaceState(null, '', '/en');
    render(
      <HubIndex
        films={filmsWith(film(1))}
        books={booksWith(book(1, { estado: 'lendo', iniciadoEm: { year: 2026, month: 10 } }))}
        albums={noAlbums}
        plays={noPlays}
      />,
      { wrapper },
    );

    expect(screen.getByText('Reading now').parentElement).toHaveTextContent(/reading since/);
    expect(screen.getAllByRole('link')[1]).toHaveTextContent('1 item logged');
  });

  it('música e teatro entram só com item, depois de livros e filmes', () => {
    const provenance = { source: 'manual', fetchedAt: '2026-11-01' } as const;

    render(
      <HubIndex
        films={filmsWith(film(1))}
        books={emptyBooks}
        albums={[
          {
            id: 'a',
            title: 'Disco de exemplo',
            artist: 'Artista de exemplo',
            inRotation: true,
            provenance,
          },
        ]}
        plays={[{ id: 'p', title: 'Peça de exemplo', date: '2026-10-18', provenance }]}
      />,
      { wrapper },
    );

    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/pessoal/filmes',
      '/pessoal/musica',
      '/pessoal/teatro',
    ]);
    expect(screen.getByText('Em rotação').parentElement).toHaveTextContent(
      'Disco de exemplo — Artista de exemplo',
    );
    expect(screen.getByText('Última peça').parentElement).toHaveTextContent('Peça de exemplo');
  });

  it('cada seção tem a sua cor e o cartão todo é um só link', () => {
    const { container } = render(
      <HubIndex
        films={filmsWith(film(1))}
        books={booksWith(book(1))}
        albums={noAlbums}
        plays={noPlays}
      />,
      { wrapper },
    );

    expect(
      [...container.querySelectorAll('.pe-index > li')].map((li) => li.getAttribute('data-tone')),
    ).toEqual(['violet', 'coral']);
  });
});

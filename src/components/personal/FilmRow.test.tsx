import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ContentFilm } from '../../content/schema/film';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import FilmRow from './FilmRow';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

// Dado de exemplo só para o teste (nunca em src/content/).
const film = (over: Partial<ContentFilm> = {}): ContentFilm => ({
  slug: 'filme-de-exemplo',
  titulo: 'Filme de exemplo',
  ano: 1999,
  editadoEm: '2026-11-01',
  ...over,
});

const renderRow = (f: ContentFilm) =>
  render(
    <ul>
      <FilmRow film={f} />
    </ul>,
    { wrapper },
  ).container;

afterEach(() => window.history.replaceState(null, '', '/'));

describe('FilmRow (008, T3.3)', () => {
  it('sem nota, sem data e sem resenha mostra só o título e o ano', () => {
    const c = renderRow(film());

    expect(c.querySelector('.pe-row-title')?.textContent).toBe('Filme de exemplo (1999)');
    expect(screen.queryByRole('img', { name: /nota/ })).not.toBeInTheDocument();
    expect(c.querySelector('.pe-row-meta')).toBeNull();
    expect(c.querySelector('.pe-row-text')).toBeNull();
  });

  it('com nota, data e resenha: estrelas com texto, mês/ano e a resenha inteira em PT', () => {
    const long = 'palavra '.repeat(70).trim();
    const c = renderRow(
      film({
        nota: 4.5,
        assistidoEm: { year: 2026, month: 3 },
        resenha: { pt: long, en: 'english' },
      }),
    );

    expect(screen.getByRole('img', { name: 'nota 4,5 de 5' })).toBeInTheDocument();
    expect(screen.getByText('mar/2026')).toBeInTheDocument();
    expect(c.querySelector('.pe-row-text')?.textContent).toBe(long);
  });

  it('em inglês: rótulo da nota, ano e resenha no idioma', () => {
    window.history.replaceState(null, '', '/en');
    renderRow(
      film({
        nota: 3,
        assistidoEm: { year: 2026 },
        resenha: { pt: 'em português', en: 'in english' },
      }),
    );

    expect(screen.getByRole('img', { name: 'rating 3 out of 5' })).toBeInTheDocument();
    expect(screen.getByText('2026')).toBeInTheDocument();
    expect(screen.getByText('in english')).toBeInTheDocument();
    expect(screen.queryByText('em português')).not.toBeInTheDocument();
  });

  it('sem link por item e sem imagem externa', () => {
    const c = renderRow(film({ nota: 2 }));

    expect(c.querySelector('a')).toBeNull();
    expect(c.querySelector('img')).toBeNull();
  });
});

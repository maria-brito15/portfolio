import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ContentFilm, ContentFilmShelf } from '../../content/schema/film';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import Films from './Films';

const shelf = vi.hoisted(() => ({
  current: { historicoCompleto: false, itens: [] } as ContentFilmShelf,
}));

vi.mock('../../content/films.content', () => ({
  get films() {
    return shelf.current;
  },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

// Dados de exemplo só para o teste (nunca em src/content/).
const film = (n: number, over: Partial<ContentFilm> = {}): ContentFilm => ({
  slug: `exemplo-${n}`,
  titulo: `Exemplo ${n}`,
  ano: 2000 + n,
  editadoEm: `2026-11-0${n}`,
  ...over,
});

afterEach(() => {
  shelf.current = { historicoCompleto: false, itens: [] };
  window.history.replaceState(null, '', '/');
});

describe('Films (008, T3.3)', () => {
  it('vazio: estado vazio, sem totais, sem rodapé e sem link', () => {
    const { container } = render(<Films />, { wrapper });

    expect(screen.getByText(/Nenhum filme registrado ainda\./)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Filmes' })).toBeInTheDocument();
    expect(container.querySelector('.pe-totals')).toBeNull();
    expect(container.querySelector('footer')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
  });

  it('poucos itens: totais com "itens registrados", anos em ordem e o mais recente aberto', () => {
    shelf.current = {
      historicoCompleto: false,
      itens: [
        film(1, { assistidoEm: { year: 2025, month: 2 }, nota: 4 }),
        film(2, { assistidoEm: { year: 2026, month: 5 }, nota: 3 }),
        film(3),
      ],
    };

    const { container } = render(<Films />, { wrapper });
    const groups = [...container.querySelectorAll('details.pe-year')];

    expect(screen.getByText('3 itens registrados')).toBeInTheDocument();
    expect(groups.map((g) => g.querySelector('summary')?.textContent)).toEqual([
      '2026 · 1 item',
      '2025 · 1 item',
      'Sem data · 1 item',
    ]);
    expect(groups.map((g) => g.hasAttribute('open'))).toEqual([true, false, false]);
    expect(screen.getByText(/Atualizado em 3 nov 2026/)).toBeInTheDocument();
  });

  it('um ano fechado ainda traz o texto da resenha no HTML', () => {
    shelf.current = {
      historicoCompleto: true,
      itens: [
        film(1, { assistidoEm: { year: 2026 } }),
        film(2, {
          assistidoEm: { year: 2024 },
          resenha: { pt: 'Resenha do ano fechado.', en: 'Closed year review.' },
        }),
      ],
    };

    const { container } = render(<Films />, { wrapper });
    const closed = container.querySelectorAll('details.pe-year')[1]!;

    expect(closed.hasAttribute('open')).toBe(false);
    expect(closed.textContent).toContain('Resenha do ano fechado.');
    expect(screen.getByText('2 filmes')).toBeInTheDocument();
  });

  it('perfil informado vira o único link externo, com rel seguro; sem imagem externa', () => {
    shelf.current = {
      perfil: 'https://letterboxd.com/exemplo/',
      historicoCompleto: false,
      itens: [film(1, { assistidoEm: { year: 2026 } })],
    };

    const { container } = render(<Films />, { wrapper });
    const links = [...container.querySelectorAll('a')];

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', 'https://letterboxd.com/exemplo/');
    expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer');
    expect(container.querySelector('img[src^="http"]')).toBeNull();
  });

  it('em inglês (/en/personal/films): interface e resenha em inglês', () => {
    window.history.replaceState(null, '', '/en/personal/films');
    shelf.current = {
      historicoCompleto: false,
      itens: [
        film(1, {
          assistidoEm: { year: 2026 },
          nota: 4.5,
          resenha: { pt: 'em português', en: 'in english' },
        }),
      ],
    };

    render(<Films />, { wrapper });

    expect(screen.getByRole('heading', { level: 1, name: 'Films' })).toBeInTheDocument();
    expect(screen.getByText('1 item logged')).toBeInTheDocument();
    expect(screen.getByText('in english')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'rating 4.5 out of 5' })).toBeInTheDocument();
    expect(screen.queryByText('em português')).not.toBeInTheDocument();
  });

  it('vazio em inglês', () => {
    window.history.replaceState(null, '', '/en/personal/films');
    render(<Films />, { wrapper });

    expect(screen.getByText(/No films logged yet\./)).toBeInTheDocument();
  });
});

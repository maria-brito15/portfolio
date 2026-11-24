import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import ShelfTotals from './ShelfTotals';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

const totals = { total: 212, comNota: 200, media: 3.74, anoRecente: 2024, noAnoRecente: 37 };

describe('ShelfTotals (008, T3.2, TD-007)', () => {
  it('PT, histórico incompleto: "itens registrados" em todo número e média com a contagem', () => {
    render(<ShelfTotals totals={totals} historicoCompleto={false} kind="films" />, { wrapper });

    expect(screen.getByText('212 itens registrados')).toBeInTheDocument();
    expect(screen.getByText('37 itens registrados em 2024')).toBeInTheDocument();
    expect(screen.getByText('Nota média 3,7 · média de 200 itens com nota')).toBeInTheDocument();
  });

  it('PT, histórico completo: "filmes" e "livros"', () => {
    const { rerender } = render(<ShelfTotals totals={totals} historicoCompleto kind="films" />, {
      wrapper,
    });

    expect(screen.getByText('212 filmes')).toBeInTheDocument();
    expect(screen.queryByText(/registrados/)).toBeNull();
    rerender(<ShelfTotals totals={totals} historicoCompleto kind="books" />);
    expect(screen.getByText('212 livros')).toBeInTheDocument();
  });

  it('EN: "items logged" e média com ponto', () => {
    window.history.replaceState(null, '', '/en');
    render(<ShelfTotals totals={totals} historicoCompleto={false} kind="books" />, { wrapper });

    expect(screen.getByText('212 items logged')).toBeInTheDocument();
    expect(screen.getByText('37 items logged in 2024')).toBeInTheDocument();
    expect(screen.getByText('Average rating 3.7 · average of 200 rated items')).toBeInTheDocument();
  });

  it('sem nota a média some (nunca 0) e sem datas não há linha do ano', () => {
    const { container } = render(
      <ShelfTotals
        totals={{ total: 1, comNota: 0, noAnoRecente: 0 }}
        historicoCompleto={false}
        kind="films"
      />,
      { wrapper },
    );

    expect(screen.getByText('1 item registrado')).toBeInTheDocument();
    expect(container.querySelectorAll('li')).toHaveLength(1);
    expect(container).not.toHaveTextContent(/média|0/);
  });
});

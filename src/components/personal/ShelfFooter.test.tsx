import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import ShelfFooter from './ShelfFooter';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

describe('ShelfFooter (008, T3.2, TD-008)', () => {
  it('PT: "Atualizado em 19 nov 2026" e link com rel seguro', () => {
    render(
      <ShelfFooter
        editadoEm="2026-11-19"
        perfil="https://letterboxd.com/x/"
        perfilLabel="Ver perfil"
      />,
      { wrapper },
    );

    const link = screen.getByRole('link', { name: 'Ver perfil' });

    expect(screen.getByText('Atualizado em 19 nov 2026')).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://letterboxd.com/x/');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('EN: "Updated on nov 19, 2026"', () => {
    window.history.replaceState(null, '', '/en');
    render(<ShelfFooter editadoEm="2026-11-19" perfilLabel="View profile" />, { wrapper });

    expect(screen.getByText('Updated on nov 19, 2026')).toBeInTheDocument();
  });

  it('sem perfil não há link; sem itens não há data; sem nenhum dos dois não renderiza', () => {
    const { container, rerender } = render(<ShelfFooter editadoEm="2026-11-19" perfilLabel="x" />, {
      wrapper,
    });

    expect(screen.queryByRole('link')).toBeNull();
    rerender(<ShelfFooter perfil="https://boxd.it/a" perfilLabel="Perfil" />);
    expect(container).not.toHaveTextContent('Atualizado em');
    expect(screen.getByRole('link', { name: 'Perfil' })).toBeInTheDocument();
    rerender(<ShelfFooter perfilLabel="x" />);
    expect(container).toBeEmptyDOMElement();
  });
});

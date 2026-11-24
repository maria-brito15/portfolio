import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ContentBookShelf } from '../../content/schema/book';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import PersonalHub from './PersonalHub';

const shelf = vi.hoisted(() => ({
  current: { historicoCompleto: false, itens: [] } as ContentBookShelf,
}));

vi.mock('../../content/books.content', () => ({
  get books() {
    return shelf.current;
  },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => {
  shelf.current = { historicoCompleto: false, itens: [] };
  window.history.replaceState(null, '', '/');
});

describe('PersonalHub (008, T3.5)', () => {
  it('prateleiras vazias: o hub abre com o título e sem cartões', () => {
    render(<PersonalHub />, { wrapper });

    expect(screen.getByRole('heading', { level: 1, name: 'Pessoal' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Seções do espaço pessoal' })).toBeNull();
  });

  it('com um livro (exemplo de teste): o cartão de livros aparece, sem estado assíncrono', () => {
    shelf.current = {
      historicoCompleto: false,
      itens: [
        {
          slug: 'exemplo',
          titulo: 'Livro de exemplo',
          autores: ['Autora de exemplo'],
          estado: 'lido',
          editadoEm: '2026-11-01',
        },
      ],
    };
    render(<PersonalHub />, { wrapper });

    expect(
      screen.getByRole('navigation', { name: 'Seções do espaço pessoal' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Livros/ })).toHaveAttribute('href', '/pessoal/livros');
    expect(screen.queryByRole('status')).toBeNull();
  });
});

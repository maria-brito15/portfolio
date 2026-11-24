import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ContentBook, ContentBookShelf } from '../../content/schema/book';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import Books from './Books';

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

// Dados de exemplo só para o teste (nunca em src/content/).
const book = (n: number, over: Partial<ContentBook> = {}): ContentBook => ({
  slug: `exemplo-${n}`,
  titulo: `Exemplo ${n}`,
  autores: ['Autora de exemplo'],
  estado: 'lido',
  editadoEm: `2026-11-0${n}`,
  ...over,
});

afterEach(() => {
  shelf.current = { historicoCompleto: false, itens: [] };
  window.history.replaceState(null, '', '/');
});

describe('Books (008, T3.4)', () => {
  it('vazio: estado vazio, sem totais, sem rodapé e sem link', () => {
    const { container } = render(<Books />, { wrapper });

    expect(screen.getByText(/Nenhum livro registrado ainda\./)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Livros' })).toBeInTheDocument();
    expect(container.querySelector('.pe-totals')).toBeNull();
    expect(container.querySelector('footer')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
  });

  it('lendo com a data, quero-ler sem estrelas e abandonado com texto; "Sem data" por último', () => {
    shelf.current = {
      historicoCompleto: false,
      itens: [
        book(1, { estado: 'lendo', iniciadoEm: { year: 2026, month: 2 } }),
        book(2, { estado: 'quero-ler' }),
        book(3, { estado: 'abandonado', lidoEm: { year: 2025, month: 6 } }),
        book(4, { estado: 'lido', lidoEm: { year: 2026, month: 4 }, nota: 4 }),
      ],
    };

    const { container } = render(<Books />, { wrapper });
    const groups = [...container.querySelectorAll('details.pe-year')];

    expect(groups.map((g) => g.querySelector('summary')?.textContent)).toEqual([
      '2026 · 1 item',
      '2025 · 1 item',
      'Sem data · 2 itens',
    ]);
    expect(groups.map((g) => g.hasAttribute('open'))).toEqual([true, false, false]);
    expect(screen.getByText('4 itens registrados')).toBeInTheDocument();
    expect(screen.getByText('lendo desde fev/2026')).toBeInTheDocument();
    expect(screen.getAllByText('Quero ler')).toHaveLength(1);
    expect(screen.getAllByText('Abandonado')).toHaveLength(1);
    expect(screen.getAllByRole('img', { name: /nota/ })).toHaveLength(1);
    expect(screen.getByText('Lendo: 1')).toBeInTheDocument();
    expect(screen.getByText('Lido: 1')).toBeInTheDocument();
    expect(screen.getByText(/Atualizado em 4 nov 2026/)).toBeInTheDocument();
  });

  it('um ano fechado ainda traz a resenha no HTML; histórico completo mostra "N livros"', () => {
    shelf.current = {
      historicoCompleto: true,
      itens: [
        book(1, { lidoEm: { year: 2026 } }),
        book(2, {
          lidoEm: { year: 2024 },
          resenha: { pt: 'Resenha do ano fechado.', en: 'Closed year review.' },
        }),
      ],
    };

    const { container } = render(<Books />, { wrapper });
    const closed = container.querySelectorAll('details.pe-year')[1]!;

    expect(closed.hasAttribute('open')).toBe(false);
    expect(closed.textContent).toContain('Resenha do ano fechado.');
    expect(screen.getByText('2 livros')).toBeInTheDocument();
  });

  it('perfil informado vira o único link externo, com rel seguro; sem imagem externa', () => {
    shelf.current = {
      perfil: 'https://example.org/exemplo/',
      historicoCompleto: false,
      itens: [book(1, { lidoEm: { year: 2026 } })],
    };

    const { container } = render(<Books />, { wrapper });
    const links = [...container.querySelectorAll('a')];

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', 'https://example.org/exemplo/');
    expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer');
    expect(container.querySelector('img[src^="http"]')).toBeNull();
  });

  it('em inglês (/en/personal/books): interface, estados e resenha em inglês', () => {
    window.history.replaceState(null, '', '/en/personal/books');
    shelf.current = {
      historicoCompleto: false,
      itens: [
        book(1, { estado: 'lendo', iniciadoEm: { year: 2026, month: 3 } }),
        book(2, {
          lidoEm: { year: 2026 },
          nota: 4.5,
          resenha: { pt: 'em português', en: 'in english' },
        }),
      ],
    };

    render(<Books />, { wrapper });

    expect(screen.getByRole('heading', { level: 1, name: 'Books' })).toBeInTheDocument();
    expect(screen.getByText('2 items logged')).toBeInTheDocument();
    expect(screen.getByText(/^reading since /)).toBeInTheDocument();
    expect(screen.getByText('in english')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'rating 4.5 out of 5' })).toBeInTheDocument();
    expect(screen.queryByText('em português')).not.toBeInTheDocument();
  });

  it('vazio em inglês', () => {
    window.history.replaceState(null, '', '/en/personal/books');
    render(<Books />, { wrapper });

    expect(screen.getByText(/No books logged yet\./)).toBeInTheDocument();
  });
});

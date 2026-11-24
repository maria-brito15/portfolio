import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { ContentBook } from '../../content/schema/book';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import BookRow from './BookRow';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

// Dado de exemplo só para o teste (nunca em src/content/).
const book = (over: Partial<ContentBook> = {}): ContentBook => ({
  slug: 'livro-de-exemplo',
  titulo: 'Livro de exemplo',
  autores: ['Autora A', 'Autor B'],
  estado: 'lido',
  editadoEm: '2026-11-01',
  ...over,
});

const renderRow = (b: ContentBook) =>
  render(
    <ul>
      <BookRow book={b} />
    </ul>,
    { wrapper },
  ).container;

afterEach(() => window.history.replaceState(null, '', '/'));

describe('BookRow (008, T3.4)', () => {
  it('título, autores e estado em texto; sem nota nada de estrela, nunca "0" nem "sem nota"', () => {
    const c = renderRow(book());

    expect(c.querySelector('.pe-row-title')?.textContent).toBe('Livro de exemplo');
    expect(screen.getByText('de Autora A, Autor B')).toBeInTheDocument();
    expect(screen.getByText('Lido')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /nota/ })).not.toBeInTheDocument();
    expect(c.textContent).not.toMatch(/sem nota|\b0\b/);
    expect(c.querySelector('.pe-row-text')).toBeNull();
  });

  it('lendo: "lendo desde mmm/aaaa" a partir de iniciadoEm', () => {
    renderRow(book({ estado: 'lendo', iniciadoEm: { year: 2026, month: 3 } }));

    expect(screen.getByText('Lendo')).toBeInTheDocument();
    expect(screen.getByText('lendo desde mar/2026')).toBeInTheDocument();
  });

  it('quero-ler: só o estado, sem datas e sem estrelas', () => {
    const c = renderRow(book({ estado: 'quero-ler' }));

    expect(screen.getByText('Quero ler')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /nota/ })).not.toBeInTheDocument();
    expect(c.textContent).not.toMatch(/desde/);
  });

  it('abandonado: o estado aparece em texto, com a data de término', () => {
    renderRow(book({ estado: 'abandonado', lidoEm: { year: 2025, month: 11 } }));

    expect(screen.getByText('Abandonado')).toBeInTheDocument();
    expect(screen.getByText('nov/2025')).toBeInTheDocument();
  });

  it('lido com nota e resenha inteira em PT', () => {
    const long = 'palavra '.repeat(90).trim();
    const c = renderRow(
      book({ nota: 4.5, lidoEm: { year: 2026 }, resenha: { pt: long, en: 'english' } }),
    );

    expect(screen.getByRole('img', { name: 'nota 4,5 de 5' })).toBeInTheDocument();
    expect(screen.getByText('2026')).toBeInTheDocument();
    expect(c.querySelector('.pe-row-text')?.textContent).toBe(long);
  });

  it('em inglês: estado, "reading since", autores e resenha no idioma', () => {
    window.history.replaceState(null, '', '/en');
    renderRow(
      book({
        estado: 'lendo',
        iniciadoEm: { year: 2026, month: 3 },
        nota: 3,
        resenha: { pt: 'em português', en: 'in english' },
      }),
    );

    expect(screen.getByText('Reading')).toBeInTheDocument();
    expect(screen.getByText(/^reading since /)).toBeInTheDocument();
    expect(screen.getByText('by Autora A, Autor B')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'rating 3 out of 5' })).toBeInTheDocument();
    expect(screen.getByText('in english')).toBeInTheDocument();
    expect(screen.queryByText('em português')).not.toBeInTheDocument();
  });

  it('sem link por item e sem imagem externa', () => {
    const c = renderRow(book({ nota: 2 }));

    expect(c.querySelector('a')).toBeNull();
    expect(c.querySelector('img')).toBeNull();
  });
});

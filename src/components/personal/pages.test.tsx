import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Book } from '../../data/personal/types';
import type { PersonalState } from '../../hooks/usePersonal';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import { mockBooks } from '../../services/integrations/hardcover/mock';
import { MOCK_FETCHED_AT, MOCK_STALE_UPDATED_AT } from '../../services/integrations/source';
import { renderApp } from '../../test/helpers';
import BooksShelves from './BooksShelves';
import ReviewBlock from './ReviewBlock';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

const ready = <T,>(
  items: T[],
  over: { stale?: boolean; source?: 'mock' | 'letterboxd' | 'hardcover' } = {},
): PersonalState<T> => ({
  status: 'ready',
  feed: {
    items,
    updatedAt: over.stale ? MOCK_STALE_UPDATED_AT : MOCK_FETCHED_AT,
    stale: over.stale ?? false,
    source: over.source ?? 'mock',
  },
});

const book = (over: Partial<Book> = {}): Book => ({
  id: 'x:b1',
  title: 'Livro de teste',
  authors: ['Autora'],
  status: 'read',
  provenance: { source: 'hardcover', fetchedAt: MOCK_FETCHED_AT },
  ...over,
});

afterEach(() => window.history.replaceState(null, '', '/'));

describe('ReviewBlock (CL-25)', () => {
  it('resenha curta: inteira e sem link de continuação', () => {
    render(<ReviewBlock review="Curta." url="https://letterboxd.com/x" />, { wrapper });

    expect(screen.getByText('RESENHA')).toBeInTheDocument();
    expect(screen.getByText('Curta.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('resenha longa: truncada, com reticências e o link canônico', () => {
    render(<ReviewBlock review={'palavra '.repeat(100)} url="https://letterboxd.com/x" />, {
      wrapper,
    });

    expect(screen.getByRole('link', { name: 'continuar no Letterboxd →' })).toHaveAttribute(
      'href',
      'https://letterboxd.com/x',
    );
    expect(screen.getByText(/…$/)).toBeInTheDocument();
  });
});

describe('BooksShelves com o mock (CL-21)', () => {
  const noop = () => {};

  it('seções: atividade, lendo agora, lidos por ano (com "sem data" no fim), favoritos, pausados e quero ler', () => {
    render(<BooksShelves state={ready(mockBooks)} retry={noop} />, { wrapper });

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Atividade de leitura',
      'Lendo agora',
      'Lidos · 2026',
      'Lidos · 2025',
      'Lidos · Sem data de término',
      'Favoritos · nota 5',
      'Pausados e abandonados',
      'Quero ler',
    ]);
  });

  it('livro sem capa mostra o placeholder tipográfico; nenhum tenta carregar imagem', () => {
    const { container } = render(<BooksShelves state={ready(mockBooks)} retry={noop} />, {
      wrapper,
    });

    // 6 livros nas estantes (os 2 "quero ler" não têm capa, só texto)
    // 6 livros nas estantes + 1 que reaparece nos favoritos (nota 5)
    expect(container.querySelectorAll('.pe-cover-ph')).toHaveLength(7);
    expect(container.querySelector('img')).toBeNull();
  });

  it('nota, páginas, estado e nota editorial', () => {
    render(<BooksShelves state={ready(mockBooks)} retry={noop} />, { wrapper });

    expect(screen.getByRole('img', { name: 'nota 4,5 de 5' })).toBeInTheDocument();
    expect(screen.getByText('412 páginas')).toBeInTheDocument();
    expect(screen.getByText('pausado')).toBeInTheDocument();
    expect(screen.getByText('abandonado')).toBeInTheDocument();
    expect(screen.getByText(/Nota editorial de exemplo/)).toBeInTheDocument();
  });

  it('vários autores e título longo aparecem inteiros', () => {
    render(<BooksShelves state={ready(mockBooks)} retry={noop} />, { wrapper });

    expect(
      screen.getByText(
        'de Primeira autora de exemplo, Segundo autor de exemplo, Terceira autora de exemplo',
        { normalizer: (s) => s.replace(/\s+/g, ' ').trim() },
      ),
    ).toBeInTheDocument();
    // o título aparece na capa-placeholder e na legenda
    expect(screen.getAllByText(/extremamente longo/)).toHaveLength(2);
  });

  it('quero ler: lista ao lado, em grade 7/5', () => {
    const { container } = render(<BooksShelves state={ready(mockBooks)} retry={noop} />, {
      wrapper,
    });
    const aside = container.querySelector('aside')!;

    expect(container.querySelector('.pe-split')).not.toBeNull();
    expect(within(aside).getAllByRole('listitem')).toHaveLength(2);
  });

  it('sem "quero ler", a grade 7/5 não é usada', () => {
    const { container } = render(
      <BooksShelves state={ready([book({ finishedAt: '2026-01-01' })])} retry={noop} />,
      { wrapper },
    );

    expect(container.querySelector('.pe-split')).toBeNull();
    expect(container.querySelector('aside')).toBeNull();
  });

  it('livro sem nota, lido ou lendo, não mostra nada de nota (008, T3.1)', () => {
    render(
      <BooksShelves
        state={ready([
          book({ id: 'a', status: 'read', finishedAt: '2026-01-01' }),
          book({ id: 'b', status: 'reading', title: 'Em andamento' }),
        ])}
        retry={noop}
      />,
      { wrapper },
    );

    expect(screen.queryAllByRole('img', { name: 'sem nota' })).toHaveLength(0);
  });

  it('selo de dados fictícios e rodapé', () => {
    render(<BooksShelves state={ready(mockBooks)} retry={noop} />, { wrapper });

    expect(screen.getByRole('note')).toHaveTextContent('DADOS FICTÍCIOS');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('via dados fictícios');
  });
});

describe('estados da estante (CL-11)', () => {
  it('carregando, erro com retry, vazio e vencido', () => {
    const retry = vi.fn();
    const { rerender } = render(<BooksShelves state={{ status: 'loading' }} retry={retry} />, {
      wrapper,
    });

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…');

    rerender(<BooksShelves state={{ status: 'error' }} retry={retry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(retry).toHaveBeenCalledTimes(1);

    rerender(<BooksShelves state={ready<Book>([])} retry={retry} />);
    expect(screen.getByText('Nenhum livro registrado ainda.')).toBeInTheDocument();

    rerender(<BooksShelves state={ready(mockBooks, { stale: true })} retry={retry} />);
    expect(screen.getByRole('status')).toHaveTextContent(/Não foi possível atualizar agora/);
  });
});

describe('páginas inteiras, com o mock real (CL-03, CL-20)', () => {
  it('/personal/books em inglês', async () => {
    window.history.replaceState(null, '', '/en');
    renderApp('/en/personal/books');

    expect(await screen.findByRole('heading', { name: 'Reading now' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Books' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Want to read' })).toBeInTheDocument();
  });

  it('/pessoal/livros', async () => {
    renderApp('/pessoal/livros');

    expect(await screen.findByRole('heading', { name: 'Lendo agora' })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('DADOS FICTÍCIOS');
  });
});

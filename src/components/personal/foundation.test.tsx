import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import { renderApp } from '../../test/helpers';
import EditorialDivider from './EditorialDivider';
import EditorialHeader from './EditorialHeader';
import EditorialSection from './EditorialSection';
import FilmPoster from './FilmPoster';
import StaleNotice from './StaleNotice';
import { Empty, ErrorState, Loading } from './States';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

describe('os quatro estados, com a mesma aparência', () => {
  it('carregando, vazio, erro e vencido usam a mesma base visual (pe-state / pe-stale)', () => {
    const { container } = render(
      <>
        <Loading />
        <Empty>Nada.</Empty>
        <ErrorState onRetry={() => {}} />
        <StaleNotice stale updatedAt="2026-11-12T06:00:00Z" />
      </>,
      { wrapper },
    );
    const classes = [...container.querySelectorAll('p')].map((p) => p.className);

    expect(classes).toHaveLength(4);
    expect(classes.slice(0, 3).every((c) => c.startsWith('pe-state'))).toBe(true);
    expect(classes[3]).toBe('pe-stale');
  });

  it('o CSS dá aos quatro a mesma geometria (um só bloco de regras)', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/personal.css'), 'utf8');

    expect(css).toMatch(/\.pe-state,\s*\.pe-stale\s*\{[^}]*border-left:/);
  });

  it('papéis certos: carregando e vencido são "status"; erro é "alert"; vazio é só texto', () => {
    render(
      <>
        <Loading />
        <Empty>Nada.</Empty>
        <ErrorState onRetry={() => {}} />
        <StaleNotice stale updatedAt="2026-11-12T06:00:00Z" />
      </>,
      { wrapper },
    );

    expect(screen.getAllByRole('status')).toHaveLength(2);
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByText('Nada.')).not.toHaveAttribute('role');
  });

  it('o erro oferece "Tentar de novo"', () => {
    const retry = vi.fn();

    render(<ErrorState onRetry={retry} />, { wrapper });
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('em inglês', () => {
    window.history.replaceState(null, '', '/en');
    render(
      <>
        <Loading />
        <ErrorState onRetry={() => {}} />
      </>,
      { wrapper },
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('EditorialSection, EditorialDivider e EditorialHeader', () => {
  it('a seção é nomeada pelo próprio título', () => {
    render(
      <EditorialSection title="Em rotação">
        <p>Conteúdo</p>
      </EditorialSection>,
    );

    const region = screen.getByRole('region', { name: 'Em rotação' });

    expect(
      within(region).getByRole('heading', { level: 2, name: 'Em rotação' }),
    ).toBeInTheDocument();
    expect(within(region).getByText('Conteúdo')).toBeInTheDocument();
  });

  it('duas seções não repetem o id do título', () => {
    const { container } = render(
      <>
        <EditorialSection title="A">x</EditorialSection>
        <EditorialSection title="B">y</EditorialSection>
      </>,
    );
    const ids = [...container.querySelectorAll('h2')].map((h) => h.id);

    expect(new Set(ids).size).toBe(2);
  });

  it('a seção pode ser lateral (aside)', () => {
    const { container } = render(
      <EditorialSection as="aside" title="Quero ler">
        x
      </EditorialSection>,
    );

    expect(container.querySelector('aside.pe-month')).not.toBeNull();
  });

  it('o divisor é decorativo', () => {
    const { container } = render(<EditorialDivider />);

    expect(container.querySelector('hr')).toHaveAttribute('aria-hidden', 'true');
  });

  it('o número editorial é decorativo e fica fora do título', () => {
    render(<EditorialHeader number="003" kicker="Pessoal / Filmes" title="Filmes" deck="lede" />);

    expect(screen.getByText('003')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Filmes$/);
  });

  it('sem número, nada é renderizado no lugar', () => {
    const { container } = render(<EditorialHeader kicker="K" title="T" />);

    expect(container.querySelector('.pe-number')).toBeNull();
  });
});

describe('FilmPoster', () => {
  const film = { title: 'Filme de teste', year: 2020, posterUrl: '/p.jpg' };

  it('FilmPoster: imagem com título e ano no alt', () => {
    render(<FilmPoster entry={film} />, { wrapper });

    expect(screen.getByRole('img', { name: 'Filme de teste (2020)' })).toHaveAttribute(
      'src',
      '/p.jpg',
    );
  });

  it('FilmPoster: sem imagem, placeholder; sem ano, alt só com o título', () => {
    render(<FilmPoster entry={{ title: 'Sem ano' }} />, { wrapper });

    expect(screen.getByRole('img', { name: 'Sem ano' })).toHaveClass('pe-cover-ph');
  });
});

describe('numeração editorial nas páginas (001 a 005)', () => {
  it.each([
    ['/pessoal', '001'],
    ['/pessoal/livros', '002'],
    ['/pessoal/filmes', '003'],
    ['/pessoal/musica', '004'],
    ['/pessoal/teatro', '005'],
  ])('%s mostra %s', async (path, number) => {
    renderApp(path);

    expect(await screen.findByText(number)).toHaveClass('pe-number');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});

describe('entrada no menu, nos dois idiomas (Navegação)', () => {
  const sidebarLink = () =>
    screen
      .getAllByRole('link')
      .filter(
        (a) =>
          ['/pessoal', '/en/personal'].includes(a.getAttribute('href') ?? '') &&
          a.closest('nav, aside'),
      )
      .map((a) => a.textContent);

  it('PT: "Pessoal" aparece no menu lateral, em qualquer página', () => {
    renderApp('/sobre');

    expect(sidebarLink().some((text) => /Pessoal/.test(text ?? ''))).toBe(true);
  });

  it('EN: "Personal" aparece no menu lateral', () => {
    window.history.replaceState(null, '', '/en');
    renderApp('/en/about');

    expect(sidebarLink().some((text) => /Personal/.test(text ?? ''))).toBe(true);
  });

  it('as subpáginas não entram no menu (vivem dentro do hub)', () => {
    renderApp('/sobre');

    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));

    expect(hrefs.some((h) => h?.startsWith('/pessoal/'))).toBe(false);
  });
});

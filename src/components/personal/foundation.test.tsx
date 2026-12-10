import { render, screen, within } from '@testing-library/react';
import { renderApp } from '../../test/helpers';
import EditorialDivider from './EditorialDivider';
import EditorialHeader from './EditorialHeader';
import EditorialSection from './EditorialSection';

afterEach(() => window.history.replaceState(null, '', '/'));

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
    renderApp('/curriculo');

    expect(sidebarLink().some((text) => /Pessoal/.test(text ?? ''))).toBe(true);
  });

  it('EN: "Personal" aparece no menu lateral', () => {
    window.history.replaceState(null, '', '/en');
    renderApp('/en/resume');

    expect(sidebarLink().some((text) => /Personal/.test(text ?? ''))).toBe(true);
  });

  it('as subpáginas não entram no menu (vivem dentro do hub)', () => {
    renderApp('/curriculo');

    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));

    expect(hrefs.some((h) => h?.startsWith('/pessoal/'))).toBe(false);
  });
});

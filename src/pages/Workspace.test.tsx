import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/helpers';
import { projects } from '../data/projects';
import { catalogProjects } from '../catalog/projectView';

beforeEach(() => sessionStorage.clear());

describe('painel inicial', () => {
  // Spec 013, FR-002: a prateleira usa os cartões do catálogo; em destaque = selo ou estudo de caso.
  it('mostra em pôsteres os projetos com selo ou estudo de caso, cada um com link para o detalhe', () => {
    renderApp('/');

    const section = screen
      .getByRole('heading', { level: 2, name: 'Projetos em destaque' })
      .closest('section')!;
    const featured = catalogProjects().filter((p) => p.badge || p.caseStudy);
    const cards = within(section).getAllByRole('listitem');

    expect(cards).toHaveLength(featured.length);
    for (const p of featured)
      expect(within(section).getByRole('link', { name: p.name.pt })).toHaveAttribute(
        'href',
        `/projetos/${p.id}`,
      );
    expect(within(section).getByRole('link', { name: 'Todos os projetos →' })).toHaveAttribute(
      'href',
      '/projetos',
    );
  });

  it('resume o GitHub: sem rede, mostra o erro com "tentar de novo", nunca um número inventado', async () => {
    renderApp('/');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar');
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver detalhes e repositórios/ })).toHaveAttribute(
      'href',
      '/github',
    );
  });

  it('troca de idioma sem perder nada', async () => {
    const user = userEvent.setup();

    renderApp('/');
    await user.click(screen.getByRole('link', { name: 'EN' }));
    for (const name of ['Quick access', 'Featured projects'])
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See projects' })).toBeInTheDocument();
  });
});

describe('página do GitHub', () => {
  it('lista só os projetos com repositório público', () => {
    renderApp('/github');

    const list = screen.getByRole('list', { name: 'Repositórios dos projetos' });
    const withRepo = projects.filter((p) => p.repo);

    expect(within(list).getAllByRole('article')).toHaveLength(withRepo.length);
    expect(
      within(list)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual(withRepo.map((p) => p.repo));
  });
});

describe('paleta: destinos diretos', () => {
  it('escolher o terminal ou uma página abre o destino sem passar pelo interpretador', async () => {
    const user = userEvent.setup();

    renderApp('/curriculo');
    await user.keyboard('{Control>}k{/Control}');

    const dialog = await screen.findByRole('dialog', { name: 'Paleta de comandos' });

    await user.type(within(dialog).getByRole('combobox'), 'terminal');
    expect(within(dialog).getByText('Páginas')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/terminal');
  });

  it('o estado vazio sugere o que tentar', async () => {
    const user = userEvent.setup();

    renderApp('/');
    await user.keyboard('{Control>}k{/Control}');

    const dialog = await screen.findByRole('dialog', { name: 'Paleta de comandos' });

    await user.type(within(dialog).getByRole('combobox'), 'zzzz');
    expect(within(dialog).getByRole('status')).toHaveTextContent('nada encontrado');
    expect(within(dialog).getByRole('status')).toHaveTextContent('Tente:');
  });

  it('um projeto abre a página de projetos na âncora do projeto (mesmo `cd` do terminal)', async () => {
    const user = userEvent.setup();

    renderApp('/');
    await user.keyboard('{Control>}k{/Control}');

    const dialog = await screen.findByRole('dialog', { name: 'Paleta de comandos' });

    await user.type(within(dialog).getByRole('combobox'), 'ecoshop');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(window.location.pathname).toBe('/projetos'));
    expect(window.location.hash).toBe('#projeto-ecoshop');
  });
});

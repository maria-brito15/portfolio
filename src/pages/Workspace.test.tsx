import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/helpers';
import { projects } from '../data/projects';
import { catalogProjects } from '../catalog/projectView';
import { HOME } from '../data/homeLayout';

beforeEach(() => sessionStorage.clear());

describe('painel inicial', () => {
  // Spec 004 (TD-002): os quatro destaques da composição, em pôsteres com link para o detalhe.
  it('mostra os quatro destaques em pôsteres, na ordem da composição, cada um com link', () => {
    renderApp('/');

    const section = screen
      .getByRole('heading', { level: 2, name: 'Em cartaz' })
      .closest('section')!;
    const ids = HOME.blocks.find((b) => b.id === 'projects')!.projects!;
    const links = within(section)
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('/projetos/'));

    expect(links.map((a) => a.getAttribute('href'))).toEqual(ids.map((id) => `/projetos/${id}`));
    for (const id of ids) {
      const p = catalogProjects().find((x) => x.id === id)!;

      expect(within(section).getByRole('link', { name: p.name.pt })).toBeInTheDocument();
    }
    expect(within(section).getByRole('link', { name: 'Todos os projetos →' })).toHaveAttribute(
      'href',
      '/projetos',
    );
  });

  // Spec 004: cabeçalho com foto e chamadas; números e atividade calculados.
  it('cabeçalho com foto e as chamadas para projetos, currículo e contato', () => {
    renderApp('/');

    expect(screen.getByRole('img', { name: 'Foto de Maria Eduarda Brito' })).toHaveAttribute(
      'width',
    );

    const hero = document.querySelector('.home-hero')!;

    for (const [name, href] of [
      ['Ver projetos', '/projetos'],
      ['Currículo', '/curriculo'],
      ['Contato', '/contato'],
    ])
      expect(within(hero as HTMLElement).getByRole('link', { name })).toHaveAttribute('href', href);
  });

  it('números e atividade recente vêm do conteúdo', () => {
    renderApp('/');

    const numbers = screen.getByRole('heading', { name: 'Em números' }).closest('section')!;

    expect(numbers).toHaveTextContent(`${catalogProjects().length}projetos`);

    const activity = screen.getByRole('heading', { name: 'Atividade recente' }).closest('section')!;

    expect(within(activity).getAllByRole('listitem').length).toBeGreaterThan(0);
    expect(within(activity).getAllByRole('listitem').length).toBeLessThanOrEqual(5);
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
    for (const name of ['Quick access', 'Now showing'])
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

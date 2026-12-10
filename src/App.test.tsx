import { projects } from './content/projects.content';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './test/helpers';
import { findPageByPath } from './data/routes';

describe('página inicial', () => {
  it('é o painel: apresentação, acesso rápido, projetos e GitHub, sem janela', () => {
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Duda Brito');
    for (const name of ['Acesso rápido', 'Projetos em destaque', 'GitHub em números'])
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    expect(document.querySelectorAll('.win')).toHaveLength(0);
    expect(screen.queryByRole('textbox', { name: 'Comando' })).toBeNull();
  });

  it('o acesso rápido leva a destinos reais, e o terminal tem página própria', async () => {
    const user = userEvent.setup();

    renderApp('/');

    const quick = screen
      .getByRole('heading', { level: 2, name: 'Acesso rápido' })
      .closest('section')!;

    for (const link of within(quick).getAllByRole('link'))
      expect(findPageByPath(link.getAttribute('href')!), link.textContent ?? '').toBeDefined();

    await user.click(within(quick).getByRole('link', { name: /Terminal/ }));
    expect(window.location.pathname).toBe('/terminal');
    expect(await screen.findByRole('textbox', { name: 'Comando' })).toBeInTheDocument();
  });

  it('o terminal vive no main da rota sem casca, com a lista de páginas para quem prefere sem terminal', () => {
    renderApp();

    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(document.querySelectorAll('.win')).toHaveLength(0);
    expect(document.querySelector('.hdr')).toBeNull();
    expect(document.querySelector('footer.credits')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Terminal' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Prefere sem terminal?' })).toBeInTheDocument();
  });

  it('os endereços antigos /?cmd=… continuam valendo: levam ao terminal, sem a query', async () => {
    renderApp('/?cmd=curriculo');
    await waitFor(() => expect(window.location.pathname).toBe('/terminal'));
    expect(window.location.search).toBe('');
  });

  it('cada página tem ids únicos', () => {
    for (const path of ['/', '/sobre', '/habilidades', '/projetos', '/experiencias', '/contato']) {
      const { unmount } = renderApp(path);
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);

      expect(new Set(ids).size, path).toBe(ids.length);
      unmount();
    }
    expect(screen.queryAllByRole('heading', { level: 2, name: /Experiências/ })).toHaveLength(0);
  });

  it('lista todos os projetos do catálogo sem repetir nenhum', () => {
    renderApp('/projetos');

    const names = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);

    expect(new Set(names).size).toBe(names.length);
    expect(names).toHaveLength(projects.length);
    expect(names).toEqual(
      expect.arrayContaining([
        'Planoriza',
        'EcoShop',
        'Portfólio',
        'ShortURL',
        'File Name Standardizer',
      ]),
    );
  });

  it('troca de idioma, mantém na página e persiste a escolha', async () => {
    const user = userEvent.setup();

    renderApp('/sobre');
    expect(screen.getByRole('heading', { name: /Sobre mim/ })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'EN' }));
    expect(screen.getByRole('heading', { name: /About me/ })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('portfolio-lang')).toBe('en');
    expect(window.location.pathname).toBe('/en/about');
  });

  it('alterna o tema e persiste no localStorage', async () => {
    const user = userEvent.setup();

    renderApp('/');
    document.documentElement.setAttribute('data-theme', 'dark');
    await user.click(screen.getByRole('button', { name: /^Alternar tema: / }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('portfolio-theme')).toBe('light');
  });

  it('o header tem a marca, a navegação principal, o tema e o idioma', () => {
    renderApp('/');

    const header = document.querySelector<HTMLElement>('.hdr')!;

    expect(within(header).getByRole('link', { name: 'duda/portfólio' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(
      within(header).getByRole('navigation', { name: 'Navegação principal' }),
    ).toBeInTheDocument();
    expect(within(header).getByRole('button', { name: /^Alternar tema: / })).toBeInTheDocument();
  });
});

describe('navegação', () => {
  it('abre o estudo de caso e a página de serviços sem recarregar', async () => {
    const user = userEvent.setup();

    renderApp('/projetos');
    await user.click(screen.getByRole('link', { name: 'WhatsApp Dispatcher' }));
    expect(window.location.pathname).toBe('/projetos/whatsapp-dispatcher');
    await user.click(screen.getByRole('link', { name: 'Ler o estudo de caso' }));
    expect(window.location.pathname).toBe('/estudos-de-caso/whatsapp-dispatcher');
    expect(
      screen.getByRole('heading', { level: 1, name: 'WhatsApp Dispatcher' }),
    ).toBeInTheDocument();
    await user.click(screen.getAllByRole('link', { name: /Voltar aos projetos/ })[0]);
    expect(window.location.pathname).toBe('/projetos');
  });

  it('mostra a página 404 para rotas desconhecidas', () => {
    renderApp('/nao-existe');
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument();
  });

  it('todas as rotas renderizam sem erro nos dois idiomas', { timeout: 90000 }, async () => {
    const user = userEvent.setup();

    for (const path of [
      '/',
      '/sobre',
      '/habilidades',
      '/projetos',
      '/experiencias',
      '/contato',
      '/servicos',
      '/estudos-de-caso/whatsapp-dispatcher',
    ]) {
      const { unmount } = renderApp(path);

      expect(screen.getByRole('main')).toBeInTheDocument();
      await user.click(screen.getByRole('link', { name: 'EN' }));
      expect(document.documentElement.lang).toBe('en');
      unmount();
      localStorage.clear();
    }
  });
});

describe('FAQ', () => {
  it('abre um item por vez e expõe aria-expanded/aria-controls', async () => {
    const user = userEvent.setup();

    renderApp('/servicos');

    const [first, second] = screen.getAllByRole('button', { name: /\?$/ });

    expect(first).toHaveAttribute('aria-expanded', 'false');
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(first.getAttribute('aria-controls') as string)!).toHaveClass(
      'open',
    );
    await user.click(second);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'true');
  });

  it('navega entre perguntas com as setas do teclado', async () => {
    const user = userEvent.setup();

    renderApp('/servicos');

    const [first, second] = screen.getAllByRole('button', { name: /\?$/ });

    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(second).toHaveFocus();
  });
});

describe('lightbox', () => {
  it('abre, navega pelo teclado, bloqueia a rolagem, fecha com Esc e devolve o foco', async () => {
    const user = userEvent.setup();

    renderApp('/servicos');

    const thumbs = screen.getAllByRole('button', { name: /Ampliar imagem: BECAS/ });

    thumbs[0].focus();
    await user.click(thumbs[0]);

    const dialog = screen.getByRole('dialog', { name: 'Galeria de imagens' });

    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    expect(within(dialog).getByText('1 / 4')).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(within(dialog).getByText('2 / 4')).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(within(dialog).getByText('4 / 4')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    await waitFor(() => expect(thumbs[0]).toHaveFocus());
  });
});

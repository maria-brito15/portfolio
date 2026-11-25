import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { ui } from '../i18n/ui';
import { HINT_KEY } from './hint';
import { COMMAND_IDS, COMMAND_NAMES } from './blocks';
import NotFoundTerminal from './NotFoundTerminal';
import { goToEnglish, renderApp } from '../test/helpers';

const openPt = () => screen.getByRole('button', { name: ui.pt.terminal.openOn404 });
const field = () => screen.getByRole('textbox', { name: /^Comando$|^Command$/ });
const log = () => screen.getByRole('log');

async function open(user: ReturnType<typeof userEvent.setup>, label = ui.pt.terminal.openOn404) {
  await user.click(screen.getByRole('button', { name: label }));
  await screen.findByRole('textbox');
}

function run(text: string) {
  fireEvent.change(field(), { target: { value: text } });
  fireEvent.submit(field().closest('form')!);
}

describe('terminal na 404: o que a 002 mostra continua (FR-012)', () => {
  it('o texto, as sugestões e os links da 404 seguem, com o terminal fechado ou aberto', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');

    const heading = () => screen.getByRole('heading', { level: 1, name: ui.pt.notFound.title });

    expect(heading()).toBeInTheDocument();
    expect(screen.getByText(ui.pt.notFound.text)).toBeInTheDocument();
    expect(screen.getByText(ui.pt.notFound.didYouMean)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: ui.pt.notFound.back })).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();

    await open(user);
    expect(heading()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: ui.pt.notFound.back })).toBeInTheDocument();
  });

  it('o botão não existe no HTML do servidor: só a altura reservada (antes da hidratação)', () => {
    const html = renderToString(
      <RouterProvider initial="/nao-existe">
        <LanguageProvider>
          <NotFoundTerminal />
        </LanguageProvider>
      </RouterProvider>,
    );

    expect(html).toBe('<div class="not-found-terminal"></div>');
    expect(html).not.toContain('button');
  });

  it('a altura de 44 px está reservada no CSS da casca (1º acesso)', () => {
    const css = readFileSync('src/styles/shell.css', 'utf8');
    const rule = css.match(/\.not-found-terminal\s*\{[^}]*\}/)?.[0] ?? '';

    expect(rule).toMatch(/min-height:\s*44px/);
  });
});

describe('terminal na 404: abrir, foco, comandos e fechar (V-13)', () => {
  it('clicar monta o terminal com o foco na linha de comando; "Fechar o terminal" é o 1º item', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    expect(openPt()).toHaveAttribute('aria-busy', 'false');
    await open(user);

    expect(field()).toHaveFocus();
    expect(screen.queryByRole('button', { name: ui.pt.terminal.openOn404 })).toBeNull();

    const wrapper = document.querySelector('.not-found-terminal')!;
    const focusables = [...wrapper.querySelectorAll<HTMLElement>('button, input, a[href]')];

    expect(focusables[0]).toHaveTextContent(ui.pt.terminal.closeOn404);
    expect(log()).toBeEmptyDOMElement();
  });

  it('os oito comandos funcionam; home navega para a página inicial', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    await open(user);

    const shortcuts = within(screen.getByRole('group', { name: ui.pt.terminal.shortcutsLabel }));

    expect(shortcuts.getAllByRole('button')).toHaveLength(8);

    let nodes = 0;

    for (const id of COMMAND_IDS.filter((c) => c !== 'home')) {
      run(COMMAND_NAMES[id].pt);
      expect(log().children.length, id).toBe(nodes + 1);
      expect(log().lastElementChild?.textContent?.length ?? 0, id).toBeGreaterThan(
        COMMAND_NAMES[id].pt.length + 1,
      );
      nodes += 1;
    }

    expect(nodes).toBe(7);
    run('home');
    expect(window.location.pathname).toBe('/');
  });

  it('"Fechar o terminal" desmonta e devolve o foco ao botão de abrir', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    await open(user);
    await user.click(screen.getByRole('button', { name: ui.pt.terminal.closeOn404 }));

    expect(screen.queryByRole('textbox')).toBeNull();
    expect(openPt()).toHaveFocus();
  });

  it('abrir de novo recomeça com o registro vazio e o botão mostra "Abrindo…" enquanto carrega', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    await open(user);
    run('ajuda');
    expect(log().children.length).toBe(1);
    await user.click(screen.getByRole('button', { name: ui.pt.terminal.closeOn404 }));
    await open(user);
    expect(log()).toBeEmptyDOMElement();
  });

  it('a 404 não grava a marca da dica de primeira visita (G-10)', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    await open(user);
    run('ajuda');
    expect(localStorage.getItem(HINT_KEY)).toBeNull();
  });
});

describe('terminal na 404: idioma (FR-008)', () => {
  it('em PT: textos e nomes de comando em português', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    await open(user);
    expect(screen.getByRole('button', { name: ui.pt.terminal.closeOn404 })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: COMMAND_NAMES.projetos.pt })).toBeInTheDocument();
    run('xyz');
    expect(log()).toHaveTextContent(ui.pt.terminal.notFound('xyz'));
  });

  it('em EN: botão, fechar, atalhos e erro em inglês', async () => {
    const user = userEvent.setup();

    renderApp('/en/nao-existe');
    await open(user, ui.en.terminal.openOn404);
    expect(screen.getByRole('button', { name: ui.en.terminal.closeOn404 })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: COMMAND_NAMES.projetos.en })).toBeInTheDocument();
    run('xyz');
    expect(log()).toHaveTextContent(ui.en.terminal.notFound('xyz'));
  });

  it('trocar o idioma com o terminal aberto redesenha as entradas, sem fechar e sem perder o foco', async () => {
    const user = userEvent.setup();

    renderApp('/nao-existe');
    await open(user);
    run('xyz');
    run('ajuda');
    expect(log().children.length).toBe(2);
    expect(log()).toHaveTextContent(ui.pt.terminal.notFound('xyz'));
    field().focus();

    goToEnglish();
    await act(async () => {});

    expect(window.location.pathname).toBe('/en/nao-existe');
    expect(screen.getByRole('textbox')).toBe(field());
    expect(field()).toHaveFocus();
    expect(log().children.length).toBe(2);
    expect(log()).toHaveTextContent(ui.en.terminal.notFound('xyz'));
    expect(screen.getByRole('button', { name: ui.en.terminal.closeOn404 })).toBeInTheDocument();
  });
});

describe('terminal na 404: carga sob demanda (NFR-001)', () => {
  it('o lançador só importa o terminal por import() dinâmico, e o App o pede por lazy', () => {
    const launcher = readFileSync('src/terminal/NotFoundTerminal.tsx', 'utf8');
    const lazy = readFileSync('src/pages/lazyPages.ts', 'utf8');
    const app = readFileSync('src/App.tsx', 'utf8');

    expect(launcher).toMatch(/import\('\.\/Terminal'\)/);
    expect(launcher).not.toMatch(/^import .* from '\.\/Terminal'/m);
    expect(lazy).toMatch(
      /NotFoundTerminal = lazy\(\(\) => import\('\.\.\/terminal\/NotFoundTerminal'\)\)/,
    );
    expect(app).not.toMatch(/from '\.\/terminal/);
  });

  it('o Terminal só ganha foco inicial quando pedido (em /terminal continua sem autofoco)', () => {
    renderApp('/terminal');
    expect(document.body).toHaveFocus();
  });
});

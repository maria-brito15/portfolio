import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { pathInLang } from '../data/routes';
import Terminal from './Terminal.next';

function renderTerminal(path = '/terminal') {
  window.history.replaceState(null, '', path);

  return render(
    <RouterProvider>
      <LanguageProvider>
        <main>
          <a href="/">Sair do terminal</a>
          <Terminal />
        </main>
      </LanguageProvider>
    </RouterProvider>,
  );
}

const field = () => screen.getByRole('textbox');
const log = () => screen.getByRole('log');

describe('Terminal novo: estrutura (TD-003, TD-014)', () => {
  it('não tem autofoco e o primeiro item focável do main é o link de sair', () => {
    renderTerminal();
    expect(document.body).toHaveFocus();
    expect(screen.getAllByRole('link')[0]).toHaveTextContent('Sair do terminal');
  });

  it('o registro existe vazio antes do 1º comando, é educado, e a introdução fica fora dele', () => {
    renderTerminal();
    expect(log()).toBeEmptyDOMElement();
    expect(log()).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('digite “ajuda” para ver os comandos')).toBeInTheDocument();
    expect(log()).not.toContainElement(screen.getByText(/digite “ajuda” para ver/));
  });

  it('o campo tem rótulo, limite de 200 e os atributos do design', () => {
    renderTerminal();
    expect(screen.getByLabelText('Comando')).toBe(field());
    expect(field()).toHaveAttribute('maxlength', '200');
    expect(field()).toHaveAttribute('autocomplete', 'off');
    expect(field()).toHaveAttribute('autocapitalize', 'none');
    expect(field()).toHaveAttribute('spellcheck', 'false');
    expect(field()).toHaveAttribute('enterkeyhint', 'send');
  });

  it('o prompt `$` é decorativo (aria-hidden)', () => {
    renderTerminal();
    for (const dollar of screen.getAllByText('$')) {
      expect(dollar).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('há um atalho por comando, em grupo nomeado, e nenhum comando extra', () => {
    renderTerminal();

    const group = screen.getByRole('group', { name: 'Atalhos de comandos' });
    const names = within(group)
      .getAllByRole('button')
      .map((b) => b.textContent);

    expect(names).toEqual([
      'ajuda',
      'ls',
      'whoami',
      'projetos',
      'curriculo',
      'academico',
      'contato',
      'home',
    ]);
  });
});

describe('Terminal novo: Enter e registro (V-03)', () => {
  it('cada comando acrescenta um nó sem trocar os anteriores', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'ajuda{Enter}');

    const first = log().firstElementChild;

    expect(log().children).toHaveLength(1);
    expect(field()).toHaveValue('');
    await user.type(field(), 'ls{Enter}');
    expect(log().children).toHaveLength(2);
    expect(log().firstElementChild).toBe(first);
  });

  it('o eco mostra o comando e a saída aparece no registro', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'ajuda{Enter}');
    expect(within(log()).getByText('lista os comandos')).toBeInTheDocument();
    expect(within(log()).getByText('ajuda', { selector: '.t-input' })).toBeInTheDocument();
  });

  it('entrada vazia ou só espaços não registra nada', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), '{Enter}');
    await user.type(field(), '   {Enter}');
    expect(log()).toBeEmptyDOMElement();
  });

  it('desconhecido mostra o erro com a dica e o "quis dizer"', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'projt{Enter}');
    expect(within(log()).getByText(/projt: comando não encontrado/)).toBeInTheDocument();
    expect(within(log()).getByText('Quis dizer “projetos”?')).toBeInTheDocument();
  });

  it('entrada hostil sai como texto, sem criar elementos', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), '<img src=x onerror=alert(1)>{Enter}');
    expect(log().querySelector('img')).toBeNull();
    expect(within(log()).getAllByText(/<img src=x onerror=alert\(1\)>/).length).toBeGreaterThan(0);
  });

  it('links de página da saída são âncoras com a rota da tabela', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'projetos{Enter}');
    expect(
      within(log())
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toContain(pathInLang('/projetos', 'pt'));
  });

  it('o registro guarda no máximo 50 entradas', async () => {
    const user = userEvent.setup();

    renderTerminal();
    for (let i = 0; i < 52; i++) {
      fireEvent.change(field(), { target: { value: i % 2 ? 'ls' : 'ajuda' } });
      await user.type(field(), '{Enter}');
    }
    expect(log().children).toHaveLength(50);
  });
});

describe('Terminal novo: Tab (V-07)', () => {
  it('completa quando há um candidato e impede o foco de sair', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'projet');
    await user.tab();
    expect(field()).toHaveValue('projetos');
    expect(field()).toHaveFocus();
  });

  it('ambíguo completa o prefixo e lista os candidatos no registro', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'c');
    await user.tab();
    expect(within(log()).getByText(/Candidatos:/)).toHaveTextContent(/curriculo.*contato/);
    expect(field()).toHaveFocus();
  });

  it('sem candidato ou com campo vazio NÃO chama preventDefault (o foco segue)', () => {
    renderTerminal();

    // fireEvent devolve `false` quando alguém chamou preventDefault.
    expect(fireEvent.keyDown(field(), { key: 'Tab' })).toBe(true);
    fireEvent.change(field(), { target: { value: 'zzz' } });
    expect(fireEvent.keyDown(field(), { key: 'Tab' })).toBe(true);
    expect(log()).toBeEmptyDOMElement();
  });

  it('com candidato chama preventDefault; Shift+Tab nunca é interceptado', () => {
    renderTerminal();
    fireEvent.change(field(), { target: { value: 'proj' } });
    expect(fireEvent.keyDown(field(), { key: 'Tab', shiftKey: true })).toBe(true);
    expect(field()).toHaveValue('proj');
    expect(fireEvent.keyDown(field(), { key: 'Tab' })).toBe(false);
  });

  it('o foco sai do campo com Tab e Shift+Tab (nunca preso)', async () => {
    const user = userEvent.setup();

    renderTerminal();
    field().focus();
    await user.tab();
    expect(field()).not.toHaveFocus();
    await user.tab({ shift: true });
    expect(field()).toHaveFocus();
    await user.tab({ shift: true });
    expect(field()).not.toHaveFocus();
  });
});

describe('Terminal novo: histórico ↑/↓ (V-07)', () => {
  it('↑ percorre as digitações, ↓ restaura o rascunho', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'ajuda{Enter}');
    await user.type(field(), 'ls{Enter}');
    await user.type(field(), 'rasc');
    await user.keyboard('{ArrowUp}');
    expect(field()).toHaveValue('ls');
    await user.keyboard('{ArrowUp}');
    expect(field()).toHaveValue('ajuda');
    await user.keyboard('{ArrowDown}');
    expect(field()).toHaveValue('ls');
    await user.keyboard('{ArrowDown}');
    expect(field()).toHaveValue('rasc');
  });

  it('as setas chamam preventDefault (o cursor não salta no campo)', () => {
    renderTerminal();
    expect(fireEvent.keyDown(field(), { key: 'ArrowUp' })).toBe(false);
    expect(fireEvent.keyDown(field(), { key: 'ArrowDown' })).toBe(false);
  });

  it('não há atalho de Ctrl+L, Ctrl+C nem Esc', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'ajuda{Enter}');
    expect(log().children).toHaveLength(1);
    await user.type(field(), 'ls');
    expect(fireEvent.keyDown(field(), { key: 'l', ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(field(), { key: 'c', ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(field(), { key: 'Escape' })).toBe(true);
    expect(field()).toHaveValue('ls');
    expect(log().children).toHaveLength(1);
  });
});

describe('Terminal novo: atalhos e foco (TD-014)', () => {
  it('o atalho executa o comando e devolve o foco à linha de comando', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.click(screen.getByRole('button', { name: 'projetos' }));
    expect(log().children).toHaveLength(1);
    expect(within(log()).getByText('projetos', { selector: '.t-input' })).toBeInTheDocument();
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
  });

  it('o mesmo atalho duas vezes executa duas vezes', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.click(screen.getByRole('button', { name: 'ajuda' }));
    await user.click(screen.getByRole('button', { name: 'ajuda' }));
    expect(log().children).toHaveLength(2);
  });

  it('`home` navega para a home no idioma da rota, igual ao Sair', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'home{Enter}');
    expect(window.location.pathname).toBe('/');
  });

  it('`home` em /en/terminal navega para /en', async () => {
    const user = userEvent.setup();

    renderTerminal('/en/terminal');
    await user.type(field(), 'home{Enter}');
    expect(window.location.pathname).toBe(pathInLang('/', 'en'));
  });
});

describe('Terminal novo: idioma (FR-008, V-09)', () => {
  it('em EN os rótulos, os atalhos e os erros saem em inglês', async () => {
    const user = userEvent.setup();

    renderTerminal('/en/terminal');
    expect(screen.getByLabelText('Command')).toBe(field());
    expect(screen.getByText('type “help” to see the commands')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'projects' })).toBeInTheDocument();
    await user.type(field(), 'xyz{Enter}');
    expect(within(log()).getByText('xyz: command not found. Type “help”.')).toBeInTheDocument();
  });

  it('trocar o idioma redesenha as entradas sem reexecutar e sem perder nenhuma', async () => {
    const user = userEvent.setup();

    renderTerminal();
    await user.type(field(), 'ajuda{Enter}');
    await user.type(field(), 'xyz{Enter}');

    const nodes = [...log().children];

    expect(within(log()).getByText('lista os comandos')).toBeInTheDocument();
    act(() => {
      window.history.pushState(null, '', '/en/terminal');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(log().children).toHaveLength(2);
    expect([...log().children]).toEqual(nodes);
    expect(within(log()).getByText('lists the commands')).toBeInTheDocument();
    expect(within(log()).getByText('xyz: command not found. Type “help”.')).toBeInTheDocument();
  });
});

describe('Terminal novo: segurança e CSS (NFR-002, FR-010)', () => {
  const read = (...p: string[]) => readFileSync(join(process.cwd(), ...p), 'utf8');
  // Sem comentários: eles citam os nomes proibidos para explicar a regra.
  const sources = ['Terminal.next.tsx', 'TerminalOutput.next.tsx'].map((f) =>
    read('src', 'terminal', f)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, ''),
  );

  it('os componentes não usam dangerouslySetInnerHTML, eval, fetch nem timer', () => {
    for (const source of sources) {
      expect(source).not.toMatch(
        /dangerouslySetInnerHTML|\beval\(|new Function|fetch\(|setTimeout/,
      );
    }
  });

  it('os componentes não importam conteúdo nem armazenamento', () => {
    for (const source of sources) {
      expect(source).not.toMatch(/src\/content|\.\.\/content|localStorage|sessionStorage/);
    }
  });

  it('o CSS usa só tokens: sem hex, sem degradê, sem animation e sem transition', () => {
    const css = read('src', 'styles', 'terminal.next.css').replace(/\/\*[\s\S]*?\*\//g, '');

    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/gradient\(/i);
    expect(css).not.toMatch(/animation|transition/);
    expect(css).toMatch(/min-height:\s*44px/);
    expect(css).toMatch(/:focus-visible/);
  });
});

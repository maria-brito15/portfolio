import { fireEvent, screen, waitFor } from '@testing-library/react';
import { ui } from '../i18n/ui';
import { renderApp } from '../test/helpers';

// O chunk do terminal falha ao carregar (rede fora do ar, arquivo trocado por um deploy novo).
vi.mock('./Terminal', () => {
  throw new Error('chunk indisponível');
});

// Troca o mock global de `lazyPages` (src/test/setup.ts): ele importaria `TerminalPage` e, com ela,
// o `Terminal` que aqui falha. A 404 só precisa do lançador.
vi.mock('../pages/lazyPages', async () => ({
  NotFoundTerminal: (await import('./NotFoundTerminal')).default,
}));

// O `<head>` da 404 é ajustado por import() sob demanda: espera-se por ele para o teste não terminar antes.
const headSettled = () => waitFor(() => expect(document.title).not.toBe(''));

describe('terminal na 404: falha ao carregar o chunk (FR-012)', () => {
  it('mostra openFailed, mantém o botão e a informação da 404', async () => {
    renderApp('/nao-existe');
    // `fireEvent.click` não passa por foco/ponteiro: o import antecipado não gasta a falha.
    fireEvent.click(screen.getByRole('button', { name: ui.pt.terminal.openOn404 }));

    expect(await screen.findByText(ui.pt.terminal.openFailed)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByRole('button', { name: ui.pt.terminal.openOn404 })).toHaveAttribute(
      'aria-busy',
      'false',
    );
    expect(
      screen.getByRole('heading', { level: 1, name: ui.pt.notFound.title }),
    ).toBeInTheDocument();
    await headSettled();
  });

  it('em inglês, a mensagem é a do EN', async () => {
    renderApp('/en/nao-existe');
    fireEvent.click(screen.getByRole('button', { name: ui.en.terminal.openOn404 }));

    expect(await screen.findByText(ui.en.terminal.openFailed)).toBeInTheDocument();
    await headSettled();
  });
});

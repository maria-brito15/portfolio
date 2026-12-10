// Spec 007, T2.5 e T2.6: formulário de contato (validação, contador, armadilha, estados, fallback sem
// JavaScript). O serviço de e-mail é simulado: nada sai para a rede.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { vi } from 'vitest';
import { contact } from '../content/contact.content';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { CONTACT_LIMITS } from '../utils/validateContact';
import ContactForm, { TRAP_FIELD_NAME } from './ContactForm';

type User = ReturnType<typeof userEvent.setup>;

// Função simples (não vi.fn): o vitest reporta como erro não tratado a rejeição devolvida por um mock.
let impl: (...args: unknown[]) => unknown;
const calls: unknown[][] = [];
let preloads = 0;

vi.mock('../services/emailService', () => ({
  EmailNotConfiguredError: class EmailNotConfiguredError extends Error {},
  classifySendError: (e: { notConfigured?: boolean; status?: number } | null) =>
    e?.notConfigured
      ? 'not-configured'
      : e?.status === 429
        ? 'rate-limited'
        : e?.status === 0
          ? 'network'
          : 'error',
  preloadEmailService: () => {
    preloads += 1;
  },
  sendContactMessage: (...args: unknown[]) => {
    calls.push(args);

    return impl(...args);
  },
}));

const MAILTO = contact.email;

function view(lang: 'pt' | 'en' = 'pt') {
  return render(
    <RouterProvider initial={lang === 'pt' ? '/contato' : '/en/contact'}>
      <LanguageProvider>
        <ContactForm mailto={MAILTO} />
      </LanguageProvider>
    </RouterProvider>,
  );
}

const nameField = () => screen.getByLabelText('Nome');
const emailField = () => screen.getByLabelText('E-mail');
const messageField = () => screen.getByLabelText('Mensagem');
const submit = () => screen.getByRole('button', { name: 'Enviar mensagem' });

async function fill(user: User, message = 'Gostei muito do portfólio!') {
  await user.type(nameField(), 'Ana Souza');
  await user.type(emailField(), 'ana@exemplo.com');
  fireEvent.change(messageField(), { target: { value: message } });
}

beforeEach(() => {
  calls.length = 0;
  preloads = 0;
  impl = () => Promise.resolve({ status: 200 });
});

describe('ContactForm: validação (T2.5)', () => {
  it('vazio: erro com ícone e texto ligado ao campo, foco no primeiro inválido, sem chamada', async () => {
    const user = userEvent.setup();

    view();
    await user.click(submit());

    expect(nameField()).toHaveAttribute('aria-invalid', 'true');
    expect(nameField()).toHaveFocus();

    const errorId = nameField().getAttribute('aria-describedby')!;
    const error = document.getElementById(errorId)!;

    expect(error).toHaveTextContent('Informe seu nome.');
    expect(error.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(calls).toHaveLength(0);
  });

  it('"a@" é e-mail inválido; o erro some quando o campo fica válido', async () => {
    const user = userEvent.setup();

    view();
    await user.type(nameField(), 'Ana Souza');
    await user.type(emailField(), 'a@');
    await user.type(messageField(), 'Mensagem longa o bastante');
    await user.click(submit());

    expect(emailField()).toHaveAttribute('aria-invalid', 'true');
    expect(emailField()).toHaveFocus();
    expect(calls).toHaveLength(0);

    await user.type(emailField(), 'exemplo.com');
    expect(emailField()).toHaveAttribute('aria-invalid', 'false');
  });

  it('contador "N / 5000" sem maxLength; 4999 e 5000 passam, 5001 vira erro e é recusado', async () => {
    const user = userEvent.setup();
    const max = CONTACT_LIMITS.message.max;

    view();
    expect(messageField()).not.toHaveAttribute('maxLength');
    await fill(user, 'x'.repeat(max - 1));
    expect(screen.getByText(`${max - 1} / ${max}`)).toBeInTheDocument();
    fireEvent.change(messageField(), { target: { value: 'x'.repeat(max) } });
    expect(messageField()).toHaveAttribute('aria-invalid', 'false');

    // colar acima do limite não corta o texto
    fireEvent.change(messageField(), { target: { value: 'x'.repeat(max + 1) } });
    expect(messageField()).toHaveValue('x'.repeat(max + 1));
    expect(messageField()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Passou do limite em 1 caractere.')).toBeInTheDocument();
    await user.click(submit());
    expect(calls).toHaveLength(0);
  });

  it('validação custa bem menos que 200 ms', async () => {
    const user = userEvent.setup();

    view();
    fireEvent.change(messageField(), { target: { value: 'y'.repeat(5000) } });

    const start = performance.now();

    await act(async () => {
      fireEvent.click(submit());
    });
    expect(performance.now() - start).toBeLessThan(200);
    void user;
  });
});

describe('ContactForm: envio e estados (T2.5)', () => {
  it('sucesso: só os 3 campos aparados seguem, confirmação e campos vazios', async () => {
    const user = userEvent.setup();

    view();
    await fill(user);
    await user.click(submit());

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Mensagem enviada!'));
    expect(calls).toEqual([
      [{ name: 'Ana Souza', email: 'ana@exemplo.com', message: 'Gostei muito do portfólio!' }],
    ]);
    expect(nameField()).toHaveValue('');
    expect(messageField()).toHaveValue('');
  });

  it.each([
    ['rede', { status: 0 }, 'Sem conexão'],
    ['429', { status: 429 }, 'Aguarde alguns segundos'],
    ['erro', { status: 500 }, 'Não foi possível enviar'],
    ['não configurado (igual a erro)', { notConfigured: true }, 'Não foi possível enviar'],
  ])('falha (%s): mantém o texto e oferece o mailto: sem parâmetros', async (_, error, text) => {
    const user = userEvent.setup();

    impl = () => ({ then: (_ok: unknown, fail: (e: unknown) => void) => fail(error) });
    view();
    await fill(user);
    await user.click(submit());

    const status = await screen.findByText(new RegExp(text));

    expect(status.querySelector('a')).toHaveAttribute('href', MAILTO);
    expect(MAILTO).not.toContain('?');
    expect(messageField()).toHaveValue('Gostei muito do portfólio!');
  });

  it('durante o envio: aria-disabled e readOnly, nunca disabled; dois cliques = uma chamada', async () => {
    const user = userEvent.setup();
    let release: (value: unknown) => void = () => undefined;

    impl = () => new Promise((resolve) => (release = resolve));
    view();
    await fill(user);
    await act(async () => {
      fireEvent.click(submit());
      fireEvent.click(submit());
    });

    expect(submit()).toHaveAttribute('aria-disabled', 'true');
    expect(submit()).not.toBeDisabled();
    expect(nameField()).toHaveAttribute('readOnly');
    expect(calls).toHaveLength(1);
    await act(async () => release({ status: 200 }));
  });

  it('pré-carrega o serviço no primeiro foco de campo, uma vez', async () => {
    const user = userEvent.setup();

    view();
    expect(preloads).toBe(0);
    await user.click(nameField());
    await user.click(emailField());
    expect(preloads).toBe(1);
  });

  it('a região de estado existe desde a primeira renderização', () => {
    view();
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });
});

describe('ContactForm: armadilha (T2.5, Q-D6)', () => {
  it('inert, aria-hidden, fora do Tab e com nome que o preenchimento automático não reconhece', () => {
    const { container } = view();
    const trap = container.querySelector(`input[name="${TRAP_FIELD_NAME}"]`)!;
    const box = trap.closest('.hp-field')!;

    expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(box).toHaveAttribute('inert');
    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(trap).toHaveAttribute('autocomplete', 'off');
    expect(['website', 'url', 'company', 'phone', 'email', 'name']).not.toContain(TRAP_FIELD_NAME);
  });

  it('preenchida: nenhuma chamada, confirmação normal e formulário vazio', async () => {
    const user = userEvent.setup();
    const { container } = view();

    await fill(user);
    fireEvent.change(container.querySelector(`input[name="${TRAP_FIELD_NAME}"]`)!, {
      target: { value: 'bot' },
    });
    await user.click(submit());

    expect(calls).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent('Mensagem enviada!');
    expect(nameField()).toHaveValue('');
  });
});

describe('ContactForm: sem JavaScript (T2.6)', () => {
  it('o HTML do servidor traz formulário e aviso com o mailto:, sem data-ready', () => {
    const html = renderToString(
      <RouterProvider initial="/contato">
        <LanguageProvider>
          <ContactForm mailto={MAILTO} />
        </LanguageProvider>
      </RouterProvider>,
    );

    expect(html).toContain('class="contact-form-wrap"');
    expect(html).not.toContain('data-ready');
    expect(html).toContain('class="contact-fallback"');
    expect(html).toContain(`href="${MAILTO}"`);
    expect(html).toContain('<form');
  });

  it('depois de montar, o contêiner ganha data-ready', () => {
    const { container } = view();

    expect(container.querySelector('.contact-form-wrap')).toHaveAttribute('data-ready');
  });

  it('EN: textos em inglês', () => {
    const { container } = view('en');

    expect(within(container).getByRole('button', { name: 'Send message' })).toBeInTheDocument();
    expect(container.querySelector('.contact-fallback')).toHaveTextContent(
      'The form needs JavaScript',
    );
  });
});

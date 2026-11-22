import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { RouterProvider } from '../router';
import { EmailNotConfiguredError } from '../services/emailService';
import { CONTACT_LIMITS } from '../utils/validateContact';
import ContactForm, { TRAP_FIELD_NAME } from './ContactForm';

// Função simples (não vi.fn): o vitest 5 reporta como erro não tratado qualquer rejeição devolvida por
// um mock, mesmo quando o componente a captura. O SDK real nunca é chamado (nenhum e-mail real).
type User = ReturnType<typeof userEvent.setup>;

let impl: (...args: unknown[]) => unknown;
const calls: unknown[][] = [];
let preloads = 0;
const logged: unknown[] = [];

vi.mock('../services/emailService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../services/emailService')>()),
  sendContactMessage: (...args: unknown[]) => {
    calls.push(args);

    return impl(...args);
  },
  preloadEmailService: () => {
    preloads += 1;
  },
  logSendFailure: (error: unknown) => {
    logged.push(error);
  },
}));

const MAIL = 'mailto:contato@exemplo.test';

function Providers({ children }: { children: ReactNode }) {
  return (
    <RouterProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </RouterProvider>
  );
}

function renderForm(path = '/contato') {
  window.history.replaceState(null, '', path);

  return render(<ContactForm email={MAIL} />, { wrapper: Providers });
}

const label = (pt: string, en: string, lang: 'pt' | 'en') => (lang === 'pt' ? pt : en);

async function fill(
  user: User,
  { name = 'Ana Souza', email = 'ana@exemplo.com', message = 'Gostei do portfólio!' } = {},
) {
  if (name) await user.type(screen.getByLabelText('Nome'), name);
  if (email) await user.type(screen.getByLabelText('E-mail'), email);
  if (message) await user.type(screen.getByLabelText('Mensagem'), message);
}

// Mensagens grandes: digitar 5000 caracteres com o userEvent seria lento; `change` é o mesmo evento.
const setMessage = (value: string) =>
  fireEvent.change(screen.getByLabelText('Mensagem'), { target: { value } });

const send = (user: User) => user.click(screen.getByRole('button', { name: 'Enviar mensagem' }));

beforeEach(() => {
  calls.length = 0;
  logged.length = 0;
  preloads = 0;
  impl = () => Promise.resolve({ status: 200 });
});

describe('ContactForm: validação (spec 007, T2.5, FR-008)', () => {
  it('vazio: erro com ícone, texto e aria-describedby em cada campo; não envia', async () => {
    const user = userEvent.setup();

    renderForm();
    await send(user);

    for (const [field, text] of [
      ['Nome', 'Informe seu nome.'],
      ['E-mail', 'Informe seu e-mail.'],
      ['Mensagem', 'Escreva uma mensagem.'],
    ] as const) {
      const input = screen.getByLabelText(field);
      const error = screen.getByText(text).closest('small')!;

      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input.getAttribute('aria-describedby')).toContain(error.id);
      expect(error.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    }
    expect(calls).toHaveLength(0);
  });

  it('e-mail "a@" mostra erro de formato com ícone e texto, sem chamar o SDK', async () => {
    const user = userEvent.setup();

    renderForm();
    await fill(user, { email: 'a@' });
    await send(user);

    const error = screen.getByText(/Informe um e-mail válido/).closest('small')!;

    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-describedby', error.id);
    expect(error.querySelector('svg')).not.toBeNull();
    expect(calls).toHaveLength(0);
  });

  it('o foco vai para o primeiro campo inválido', async () => {
    const user = userEvent.setup();

    renderForm();
    await fill(user, { name: 'Ana Souza', email: '', message: '' });
    await send(user);
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
  });

  it('o erro some quando o campo fica válido', async () => {
    const user = userEvent.setup();

    renderForm();
    await send(user);
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Nome'), 'Ana');
    expect(screen.queryByText('Informe seu nome.')).toBeNull();
    expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'false');
  });

  it('nome curto e mensagem curta mostram os números da constante', async () => {
    const user = userEvent.setup();

    renderForm();
    await fill(user, { name: 'A', message: 'curta' });
    await send(user);
    expect(screen.getByText(`O nome deve ter pelo menos ${CONTACT_LIMITS.name.min} caracteres.`));
    expect(
      screen.getByText(`A mensagem deve ter pelo menos ${CONTACT_LIMITS.message.min} caracteres.`),
    ).toBeInTheDocument();
  });

  it('a validação responde muito abaixo de 200 ms (NFR-001)', async () => {
    const user = userEvent.setup();

    renderForm();
    await fill(user, { name: '', email: 'a@', message: '' });
    setMessage('x'.repeat(5001));

    const started = performance.now();

    await send(user);
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true');
    expect(performance.now() - started).toBeLessThan(200);
  });
});

describe('ContactForm: contador e limite (FR-011, TD-004)', () => {
  it('mostra "N / 5000", sem maxLength e sem aria-live no contador', () => {
    renderForm();
    setMessage('abc');

    const counter = screen.getByText(`3 / ${CONTACT_LIMITS.message.max}`);

    expect(counter).toBeInTheDocument();
    expect(counter).not.toHaveAttribute('aria-live');
    expect(screen.getByLabelText('Mensagem')).not.toHaveAttribute('maxlength');
    expect(screen.getByLabelText('Mensagem').getAttribute('aria-describedby')).toContain(
      counter.id,
    );
  });

  it('4999 e 5000 caracteres são aceitos e enviados', async () => {
    const user = userEvent.setup();

    for (const size of [4999, 5000]) {
      calls.length = 0;
      renderForm();
      await fill(user, { message: '' });
      setMessage('x'.repeat(size));
      await send(user);
      await waitFor(() => expect(calls).toHaveLength(1));
      expect(screen.queryByText(/Passou do limite/)).toBeNull();
      document.body.innerHTML = '';
    }
  });

  it('5001 caracteres: erro "Passou do limite em 1 caracteres", envio recusado', async () => {
    const user = userEvent.setup();

    renderForm();
    await fill(user, { message: '' });
    setMessage('x'.repeat(5001));
    expect(screen.getByText(`5001 / ${CONTACT_LIMITS.message.max}`)).toHaveClass('is-over');
    expect(screen.getByText('Passou do limite em 1 caracteres.')).toBeInTheDocument();
    expect(screen.getByLabelText('Mensagem')).toHaveAttribute('aria-invalid', 'true');
    await send(user);
    expect(calls).toHaveLength(0);
  });

  it('colar texto acima do limite não corta: o contador vira erro e o texto fica inteiro', () => {
    renderForm();
    setMessage('y'.repeat(6000));
    expect((screen.getByLabelText('Mensagem') as HTMLTextAreaElement).value).toHaveLength(6000);
    expect(screen.getByText('Passou do limite em 1000 caracteres.')).toBeInTheDocument();
  });

  it('emoji conta como um caractere no contador', () => {
    renderForm();
    setMessage('😀😀😀');
    expect(screen.getByText(`3 / ${CONTACT_LIMITS.message.max}`)).toBeInTheDocument();
  });
});

describe('ContactForm: envio, estados e falhas (FR-009)', () => {
  it('sucesso: confirmação, formulário vazio, foco no botão, só os 4 campos seguem ao serviço', async () => {
    const user = userEvent.setup();

    renderForm();
    await fill(user, { name: '  Ana Souza ', email: ' ana@exemplo.com ' });
    await send(user);

    expect(await screen.findByText(/Mensagem enviada!/)).toBeInTheDocument();
    expect(calls).toEqual([
      [{ name: 'Ana Souza', email: 'ana@exemplo.com', message: 'Gostei do portfólio!' }],
    ]);
    expect(screen.getByLabelText('Nome')).toHaveValue('');
    expect(screen.getByLabelText('E-mail')).toHaveValue('');
    expect(screen.getByLabelText('Mensagem')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toHaveFocus();
  });

  it.each([
    ['rede', { status: 0 }, /Sem conexão/],
    ['429', { status: 429 }, /Aguarde alguns segundos/],
    ['erro do serviço', { status: 400 }, /Não foi possível enviar/],
    ['não configurado', new EmailNotConfiguredError(), /Não foi possível enviar/],
  ])(
    '%s: mantém o texto, mostra mailto: sem parâmetros e nenhum motivo técnico',
    async (_n, failure, message) => {
      const user = userEvent.setup();

      impl = () => Promise.reject(failure);
      renderForm();
      await fill(user);
      await send(user);

      expect(await screen.findByText(message)).toBeInTheDocument();
      expect(screen.getByLabelText('Mensagem')).toHaveValue('Gostei do portfólio!');
      expect(screen.getByLabelText('Nome')).toHaveValue('Ana Souza');

      const link = within(screen.getByRole('status')).getByRole('link');

      expect(link).toHaveAttribute('href', MAIL);
      expect(link.getAttribute('href')).not.toContain('?');
      expect(screen.queryByText(/ainda não está ativo|VITE_/)).toBeNull();
    },
  );

  it('só registra o status da falha (sem campos), e não registra o não configurado', async () => {
    const user = userEvent.setup();

    impl = () => Promise.reject({ status: 400 });
    renderForm();
    await fill(user);
    await send(user);
    await screen.findByText(/Não foi possível enviar/);
    expect(logged).toEqual([{ status: 400 }]);

    logged.length = 0;
    impl = () => Promise.reject(new EmailNotConfiguredError());
    await send(user);
    await waitFor(() => expect(calls).toHaveLength(2));
    expect(logged).toEqual([]);
  });

  it('a nova tentativa é o próprio botão Enviar: depois da falha, o envio seguinte funciona', async () => {
    const user = userEvent.setup();

    impl = () => Promise.reject({ status: 0 });
    renderForm();
    await fill(user);
    await send(user);
    await screen.findByText(/Sem conexão/);
    impl = () => Promise.resolve({ status: 200 });
    await send(user);
    expect(await screen.findByText(/Mensagem enviada!/)).toBeInTheDocument();
  });

  it('durante o envio: aria-disabled e readOnly, nunca disabled; dois cliques = uma chamada', async () => {
    const user = userEvent.setup();
    let finish: (value: unknown) => void = () => undefined;

    impl = () =>
      new Promise((resolve) => {
        finish = resolve;
      });
    renderForm();
    await fill(user);

    const button = screen.getByRole('button', { name: 'Enviar mensagem' });

    await user.click(button);
    await user.click(screen.getByRole('button', { name: 'Enviando…' }));

    const sending = screen.getByRole('button', { name: 'Enviando…' });

    expect(sending).toHaveAttribute('aria-disabled', 'true');
    expect(sending).not.toBeDisabled();
    expect(screen.getByLabelText('Nome')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Nome')).not.toBeDisabled();
    expect(calls).toHaveLength(1);
    finish({ status: 200 });
    expect(await screen.findByText(/Mensagem enviada!/)).toBeInTheDocument();
    expect(calls).toHaveLength(1);
  });

  it('a região de status existe desde a primeira renderização (role=status, aria-live=polite)', () => {
    renderForm();

    const status = screen.getByRole('status');

    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toBeEmptyDOMElement();
  });

  it('nada é gravado em localStorage nem sessionStorage', async () => {
    const user = userEvent.setup();
    const before = JSON.stringify({ ...localStorage });

    renderForm();
    await fill(user);
    await send(user);
    await screen.findByText(/Mensagem enviada!/);
    expect(JSON.stringify({ ...localStorage })).toBe(before);
    expect(sessionStorage.length).toBe(0);
  });
});

describe('ContactForm: armadilha (FR-010, TD-005, Q-D6)', () => {
  const trap = (container: HTMLElement) =>
    container.querySelector<HTMLInputElement>(`input[name="${TRAP_FIELD_NAME}"]`)!;

  it('contêiner com aria-hidden e inert, input fora da ordem de tabulação, nome fora da lista proibida', () => {
    const { container } = renderForm();
    const input = trap(container);
    const wrapper = input.closest('.hp-field')!;

    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper).toHaveAttribute('inert');
    expect(input).toHaveAttribute('tabindex', '-1');
    expect(input).toHaveAttribute('autocomplete', 'off');
    for (const forbidden of [
      'website',
      'url',
      'company',
      'phone',
      'email',
      'name',
      'address',
      'homepage',
      'fax',
      'title',
    ])
      expect(TRAP_FIELD_NAME).not.toBe(forbidden);
    // Nem o nome dos campos reais nem um sinônimo que o preenchimento automático reconheça.
    expect(TRAP_FIELD_NAME).not.toMatch(/web|url|company|phone|mail|name|addr|org|tel/i);
  });

  it('a armadilha não é acessível: Tab nunca chega nela e ela fica fora da árvore de acessibilidade', async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(trap(container)).not.toHaveFocus();
    expect(screen.queryByRole('textbox', { name: '' })).toBeNull();
  });

  it('preenchida: nenhuma chamada ao SDK, nada registrado; mostra a confirmação normal e esvazia', async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    await fill(user);
    fireEvent.change(trap(container), { target: { value: 'sou um robô' } });
    await send(user);

    expect(await screen.findByText(/Mensagem enviada!/)).toBeInTheDocument();
    expect(calls).toHaveLength(0);
    expect(logged).toHaveLength(0);
    expect(screen.getByLabelText('Nome')).toHaveValue('');
    expect(screen.getByLabelText('Mensagem')).toHaveValue('');
  });

  it('é checada antes da validação: preenchida com o resto vazio também mostra a confirmação', async () => {
    const user = userEvent.setup();
    const { container } = renderForm();

    fireEvent.change(trap(container), { target: { value: 'x' } });
    await send(user);
    expect(await screen.findByText(/Mensagem enviada!/)).toBeInTheDocument();
    expect(screen.queryByText('Informe seu nome.')).toBeNull();
    expect(calls).toHaveLength(0);
  });
});

describe('ContactForm: pré-carga e idiomas', () => {
  it('o primeiro foco em um campo pré-carrega o chunk do SDK, uma vez só', async () => {
    const user = userEvent.setup();

    renderForm();
    expect(preloads).toBe(0);
    await user.click(screen.getByLabelText('Nome'));
    await user.click(screen.getByLabelText('E-mail'));
    expect(preloads).toBe(1);
  });

  it.each(['pt', 'en'] as const)('rótulos e erros em %s', async (lang) => {
    const user = userEvent.setup();

    renderForm(lang === 'pt' ? '/contato' : '/en/contact');
    await user.click(
      screen.getByRole('button', { name: label('Enviar mensagem', 'Send message', lang) }),
    );
    expect(
      screen.getByText(label('Informe seu nome.', 'Please enter your name.', lang)),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(label('Mensagem', 'Message', lang))).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('em inglês: contador, erro de tamanho e confirmação', async () => {
    const user = userEvent.setup();

    renderForm('/en/contact');
    await user.type(screen.getByLabelText('Name'), 'Ana Souza');
    await user.type(screen.getByLabelText('Email'), 'ana@example.com');
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'x'.repeat(5002) } });
    expect(screen.getByText('Over the limit by 2 characters.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there!' } });
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText(/Message sent!/)).toBeInTheDocument();
  });
});

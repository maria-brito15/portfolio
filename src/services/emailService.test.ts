import { vi } from 'vitest';

async function load(
  env: { service?: string; template?: string; key?: string },
  send?: (...args: unknown[]) => unknown,
) {
  vi.resetModules();
  vi.stubEnv('VITE_EMAILJS_SERVICE_ID', env.service ?? '');
  vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', env.template ?? '');
  vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', env.key ?? '');
  if (send) vi.doMock('@emailjs/browser', () => ({ default: { send } }));

  return import('./emailService');
}

describe('emailService', () => {
  it('sem variáveis do EmailJS, recusa o envio com erro explícito (sem fingir sucesso)', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', '');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', '');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', '');

    const mod = await import('./emailService');

    expect(mod.isEmailConfigured()).toBe(false);
    await expect(
      mod.sendContactMessage({ name: 'A', email: 'a@b.co', message: 'x' }),
    ).rejects.toBeInstanceOf(mod.EmailNotConfiguredError);
  });

  it('configurado, envia os parâmetros esperados pelo template', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'svc');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'tpl');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'pub');

    const send = vi.fn().mockResolvedValue({ status: 200 });

    vi.doMock('@emailjs/browser', () => ({ default: { send } }));

    const mod = await import('./emailService');

    await mod.sendContactMessage({ name: 'Ana', email: 'ana@exemplo.com', message: 'oi' });
    expect(send).toHaveBeenCalledWith(
      'svc',
      'tpl',
      {
        from_name: 'Ana',
        from_email: 'ana@exemplo.com',
        reply_to: 'ana@exemplo.com',
        message: 'oi',
      },
      expect.objectContaining({ publicKey: 'pub' }),
    );
  });

  it('ativa as proteções do SDK (headless bloqueado e limite de envios)', async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    const mod = await load({ service: 's', template: 't', key: 'k' }, send);

    await mod.sendContactMessage({ name: 'Ana', email: 'a@b.co', message: 'olá, tudo bem?' });

    const options = send.mock.calls[0][3];

    expect(options.blockHeadless).toBe(true);
    expect(options.limitRate.throttle).toBeGreaterThan(0);
  });

  it('configuração parcial conta como não configurada', async () => {
    const mod = await load({ service: 's', template: 't', key: '' });

    expect(mod.isEmailConfigured()).toBe(false);
  });

  it('propaga a rejeição do SDK e classifica o tipo de falha', async () => {
    const mod = await load({ service: 's', template: 't', key: 'k' }, () =>
      Promise.reject({ status: 429, text: 'Too Many Requests' }),
    );
    const error = await mod
      .sendContactMessage({ name: 'Ana', email: 'a@b.co', message: 'olá, tudo bem?' })
      .catch((e) => e);

    expect(error.status).toBe(429);
    expect(mod.classifySendError(error)).toBe('rate-limited');
    expect(mod.classifySendError({ status: 0 })).toBe('network');
    expect(mod.classifySendError({ status: 400, text: 'template invalid' })).toBe('error');
    expect(mod.classifySendError(new mod.EmailNotConfiguredError())).toBe('not-configured');
  });

  it('payload: só from_name, from_email, reply_to e message; nada em localStorage', async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    const mod = await load({ service: 's', template: 't', key: 'k' }, send);
    const setItem = vi.fn();

    vi.stubGlobal('localStorage', { setItem, getItem: vi.fn() });

    await mod.sendContactMessage({ name: 'Ana', email: 'a@b.co', message: 'olá, tudo bem?' });

    expect(Object.keys(send.mock.calls[0][2]).sort()).toEqual(
      ['from_name', 'from_email', 'message', 'reply_to'].sort(),
    );
    expect(setItem).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('o SDK só é importado dentro de sendContactMessage (import dinâmico)', async () => {
    const loaded = vi.fn();
    const send = vi.fn().mockResolvedValue({ status: 200 });

    vi.resetModules();
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 's');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 't');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'k');
    vi.doMock('@emailjs/browser', () => {
      loaded();

      return { default: { send } };
    });

    const mod = await import('./emailService');

    expect(loaded).not.toHaveBeenCalled();

    const pending = mod.sendContactMessage({ name: 'Ana', email: 'a@b.co', message: 'olá, tudo' });

    await pending;
    expect(loaded).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('sem variáveis, nem o envio nem a pré-carga baixam o SDK', async () => {
    const loaded = vi.fn();

    vi.resetModules();
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', '');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', '');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', '');
    vi.doMock('@emailjs/browser', () => {
      loaded();

      return { default: { send: vi.fn() } };
    });

    const mod = await import('./emailService');

    mod.preloadEmailService();
    await mod
      .sendContactMessage({ name: 'A', email: 'a@b.co', message: 'x' })
      .catch(() => undefined);
    expect(loaded).not.toHaveBeenCalled();
  });

  it('a pré-carga, configurada, baixa o SDK sem enviar', async () => {
    const loaded = vi.fn();
    const send = vi.fn();

    vi.resetModules();
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 's');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 't');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'k');
    vi.doMock('@emailjs/browser', () => {
      loaded();

      return { default: { send } };
    });

    const mod = await import('./emailService');

    mod.preloadEmailService();
    await vi.waitFor(() => expect(loaded).toHaveBeenCalledTimes(1));
    expect(send).not.toHaveBeenCalled();
  });

  it('console.error registra só o status, nunca os campos', async () => {
    const mod = await load({ service: 's', template: 't', key: 'k' }, () =>
      Promise.reject({ status: 429, text: 'texto@do.servidor' }),
    );
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await mod
      .sendContactMessage({
        name: 'Ana Secreta',
        email: 'ana@exemplo.com',
        message: 'mensagem privada',
      })
      .catch(() => undefined);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]).toEqual(['Falha no envio, status:', 429]);
    expect(JSON.stringify(spy.mock.calls)).not.toMatch(/Ana|exemplo|privada/);
    spy.mockRestore();
  });

  it('rede (status 0) e erro do serviço também propagam e classificam', async () => {
    const mod = await load({ service: 's', template: 't', key: 'k' }, () =>
      Promise.reject({ status: 0, text: '' }),
    );
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = await mod
      .sendContactMessage({ name: 'Ana', email: 'a@b.co', message: 'olá, tudo bem?' })
      .catch((e) => e);

    expect(mod.classifySendError(error)).toBe('network');
    spy.mockRestore();
  });
});

import { readFileSync } from 'node:fs';
import { vi } from 'vitest';

async function load(
  env: { service?: string; template?: string; key?: string },
  send?: (...args: unknown[]) => unknown,
  onSdkLoaded?: () => void,
) {
  vi.resetModules();
  vi.stubEnv('VITE_EMAILJS_SERVICE_ID', env.service ?? '');
  vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', env.template ?? '');
  vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', env.key ?? '');
  if (send) {
    vi.doMock('@emailjs/browser', () => {
      onSdkLoaded?.();

      return { default: { send } };
    });
  }

  return import('./emailService');
}

const FIELDS = { name: 'Ana', email: 'ana@exemplo.com', message: 'Olá, tudo bem?' };

describe('emailService', () => {
  it('sem variáveis do EmailJS, recusa o envio com erro explícito (sem fingir sucesso)', async () => {
    const mod = await load({});

    expect(mod.isEmailConfigured()).toBe(false);
    await expect(mod.sendContactMessage(FIELDS)).rejects.toBeInstanceOf(
      mod.EmailNotConfiguredError,
    );
  });

  it('sem variáveis, nem o SDK é carregado', async () => {
    const loaded = vi.fn();
    const mod = await load({}, vi.fn(), loaded);

    await mod.sendContactMessage(FIELDS).catch(() => undefined);
    mod.preloadEmailService();
    expect(loaded).not.toHaveBeenCalled();
  });

  it('configurado, envia só os quatro parâmetros esperados pelo template (nenhum campo extra)', async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    const mod = await load({ service: 'svc', template: 'tpl', key: 'pub' }, send);

    await mod.sendContactMessage({
      ...FIELDS,
      // Campo que não faz parte do contrato: não pode seguir ao serviço.
      website: 'armadilha',
    } as typeof FIELDS);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(
      'svc',
      'tpl',
      {
        from_name: 'Ana',
        from_email: 'ana@exemplo.com',
        reply_to: 'ana@exemplo.com',
        message: 'Olá, tudo bem?',
      },
      expect.objectContaining({ publicKey: 'pub' }),
    );
    expect(Object.keys(send.mock.calls[0][2] as object).sort()).toEqual([
      'from_email',
      'from_name',
      'message',
      'reply_to',
    ]);
  });

  it('o SDK só é carregado depois da chamada de envio (import dinâmico), uma vez só', async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    const loaded = vi.fn();
    const mod = await load({ service: 's', template: 't', key: 'k' }, send, loaded);

    expect(loaded).not.toHaveBeenCalled();
    await mod.sendContactMessage(FIELDS);
    expect(loaded).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
    await mod.sendContactMessage(FIELDS);
    expect(loaded).toHaveBeenCalledTimes(1);
  });

  it('a pré-carga baixa o chunk sem enviar nada', async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    const loaded = vi.fn();
    const mod = await load({ service: 's', template: 't', key: 'k' }, send, loaded);

    mod.preloadEmailService();
    await vi.waitFor(() => expect(loaded).toHaveBeenCalledTimes(1));
    expect(send).not.toHaveBeenCalled();
  });

  it('ativa as proteções do SDK (headless bloqueado e limite de envios de 15 s)', async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    const mod = await load({ service: 's', template: 't', key: 'k' }, send);

    await mod.sendContactMessage(FIELDS);

    const options = send.mock.calls[0][3];

    expect(options.blockHeadless).toBe(true);
    expect(options.limitRate.throttle).toBe(15000);
  });

  it('configuração parcial conta como não configurada', async () => {
    const mod = await load({ service: 's', template: 't', key: '' });

    expect(mod.isEmailConfigured()).toBe(false);
  });

  it('propaga a rejeição do SDK e classifica: rede, 429, erro e não configurado', async () => {
    const mod = await load({ service: 's', template: 't', key: 'k' }, () =>
      Promise.reject({ status: 429, text: 'Too Many Requests' }),
    );
    const error = await mod.sendContactMessage(FIELDS).catch((e) => e);

    expect(error.status).toBe(429);
    expect(mod.classifySendError(error)).toBe('rate-limited');
    expect(mod.classifySendError({ status: 0 })).toBe('network');
    expect(mod.classifySendError({ status: 400, text: 'template invalid' })).toBe('error');
    expect(mod.classifySendError(new mod.EmailNotConfiguredError())).toBe('not-configured');
  });

  it('o registro de falha leva só o status, nunca os campos nem o texto do serviço', async () => {
    const mod = await load({});
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    mod.logSendFailure({ status: 400, text: 'ana@exemplo.com Olá, tudo bem?' });
    mod.logSendFailure(new Error('ana@exemplo.com'));

    const printed = JSON.stringify(spy.mock.calls);

    expect(printed).toContain('400');
    expect(printed).not.toContain('ana@exemplo.com');
    expect(printed).not.toContain('Olá');
    spy.mockRestore();
  });

  it('nada é gravado em localStorage nem sessionStorage (o texto fica só no estado)', () => {
    const code = readFileSync('src/services/emailService.ts', 'utf8')
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');

    expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB/);
  });
});

describe('o SDK do EmailJS só aparece em emailService (spec 007, T1.4)', () => {
  it('nenhum outro arquivo de src importa o pacote @emailjs/browser', async () => {
    const { readdirSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);

        return statSync(full).isDirectory() ? walk(full) : /\.tsx?$/.test(name) ? [full] : [];
      });
    const offenders = walk('src')
      .filter((file) => !/emailService(\.test)?\.ts$/.test(file) && !file.endsWith('.d.ts'))
      .filter((file) => /@emailjs\/browser/.test(readFileSync(file, 'utf8')));

    expect(offenders).toEqual([]);
  });
});

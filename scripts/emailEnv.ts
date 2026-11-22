// Variáveis do EmailJS no build (spec 007, T1.5, R-006): sem elas o formulário de contato cai em
// `not-configured` e ninguém percebe. O build avisa (não falha: o `verify` local não tem `.env`).
import type { Plugin } from 'vite';

export const EMAIL_ENV_KEYS = [
  'VITE_EMAILJS_SERVICE_ID',
  'VITE_EMAILJS_TEMPLATE_ID',
  'VITE_EMAILJS_PUBLIC_KEY',
] as const;

/** Nomes das variáveis do EmailJS ausentes ou vazias. */
export function missingEmailEnv(env: Record<string, string | undefined>): string[] {
  return EMAIL_ENV_KEYS.filter((key) => !env[key]?.trim());
}

/** Texto do aviso, ou `null` quando está tudo definido. */
export function emailEnvWarning(missing: readonly string[]): string | null {
  return missing.length === 0
    ? null
    : `formulário de contato sem envio: faltam ${missing.join(', ')}. ` +
        'Defina as variáveis no `.env` ou no painel do Netlify (veja `.env.example`); ' +
        'sem elas o formulário mostra só o e-mail direto.';
}

/** Aviso no `buildStart` do build normal; o modo `prova` tem as suas (`.env.prova`). */
export function emailEnvPlugin(
  mode: string,
  readEnv: () => Record<string, string | undefined>,
): Plugin {
  return {
    name: 'portfolio-email-env',
    apply: 'build',
    buildStart() {
      if (mode === 'prova') return;

      const message = emailEnvWarning(missingEmailEnv(readEnv()));

      if (message) this.warn(message);
    },
  };
}

// Aviso de build quando faltam as variáveis do EmailJS (spec 007, R-006). Não falha o build: o
// `verify` local não tem `.env`. No modo `prova` o `.env.prova` as fornece, então não avisa.
import { loadEnv, type Plugin } from 'vite';
import { PUBLIC_BY_DESIGN } from './secretScan';

/** Nomes das variáveis do EmailJS sem valor (vazio ou só espaços conta como ausente). */
export function missingEmailEnv(env: Record<string, string | undefined>): string[] {
  return PUBLIC_BY_DESIGN.filter((name) => !env[name]?.trim());
}

export function emailEnvWarning(missing: readonly string[]): string {
  return `AVISO: faltam ${missing.join(', ')}. O formulário de contato fica sem envio (só o mailto:). Defina as variáveis no painel do Netlify (veja .env.example).`;
}

export function emailEnvWarningPlugin(): Plugin {
  return {
    name: 'portfolio-email-env-warning',
    apply: 'build',
    configResolved(config) {
      if (config.mode === 'prova') return;

      const env = {
        ...loadEnv(config.mode, config.envDir || config.root, 'VITE_'),
        ...process.env,
      };
      const missing = missingEmailEnv(env);

      if (missing.length > 0) config.logger.warn(emailEnvWarning(missing));
    },
  };
}

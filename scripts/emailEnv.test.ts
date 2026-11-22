// Spec 007, T1.5 (R-006, V-08): `.env.prova` só com valores falsos, aviso de build sem variáveis e
// `checkDist` reprovando valor de prova em `dist/`.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { vi } from 'vitest';
import { checkDist, provaValues } from './checkDist.mjs';
import { EMAIL_ENV_KEYS, emailEnvPlugin, emailEnvWarning, missingEmailEnv } from './emailEnv';
import { PUBLIC_BY_DESIGN } from './secretScan';

describe('.env.prova (spec 007, T1.5)', () => {
  const lines = readFileSync('.env.prova', 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '' && !line.trim().startsWith('#'));
  const entries = lines.map((line) => [line.split('=')[0], line.slice(line.indexOf('=') + 1)]);

  it('tem exatamente os três IDs do EmailJS, todos com prefixo prova-', () => {
    expect(entries.map(([name]) => name).sort()).toEqual([...EMAIL_ENV_KEYS].sort());
    for (const [name, value] of entries) expect(value, name).toMatch(/^prova-[a-z-]+$/);
  });

  it('são as mesmas três variáveis públicas por desenho (nenhuma outra, nenhum segredo)', () => {
    expect(EMAIL_ENV_KEYS).toEqual(PUBLIC_BY_DESIGN);
  });

  it('o .gitignore não o ignora (o arquivo é commitado)', () => {
    const ignore = readFileSync('.gitignore', 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim());

    expect(ignore).not.toContain('.env.prova');
    expect(ignore).not.toContain('.env.*');
  });
});

describe('aviso de build sem as variáveis do EmailJS', () => {
  const complete = Object.fromEntries(EMAIL_ENV_KEYS.map((key) => [key, 'valor']));

  it('lista as ausentes e as vazias; completo não avisa', () => {
    expect(missingEmailEnv({})).toEqual([...EMAIL_ENV_KEYS]);
    expect(missingEmailEnv({ ...complete, VITE_EMAILJS_PUBLIC_KEY: '  ' })).toEqual([
      'VITE_EMAILJS_PUBLIC_KEY',
    ]);
    expect(missingEmailEnv(complete)).toEqual([]);
    expect(emailEnvWarning([])).toBeNull();
    expect(emailEnvWarning(['VITE_EMAILJS_SERVICE_ID'])).toContain('VITE_EMAILJS_SERVICE_ID');
  });

  function run(mode: string, env: Record<string, string | undefined>) {
    const warn = vi.fn();
    const plugin = emailEnvPlugin(mode, () => env) as unknown as {
      buildStart: (this: { warn: typeof warn }) => void;
    };

    plugin.buildStart.call({ warn });

    return warn;
  }

  it('o aviso aparece sem variáveis e some com elas; não falha o build', () => {
    expect(run('production', {})).toHaveBeenCalledTimes(1);
    expect(run('production', complete)).not.toHaveBeenCalled();
  });

  it('no modo prova não avisa (as variáveis vêm do .env.prova)', () => {
    expect(run('prova', {})).not.toHaveBeenCalled();
  });
});

describe('checkDist reprova valor de prova em dist/', () => {
  const made: string[] = [];
  const page =
    '<html lang="pt-BR"><body><div id="root"><div>x</div><main><h1>t</h1></main></div></body></html>';
  const base: Record<string, string> = Object.fromEntries(
    [
      'index.html',
      'en.html',
      '404.html',
      'en/404.html',
      'terminal.html',
      'en/terminal.html',
      'projetos.html',
      'en/projects.html',
    ].map((file) => [
      file,
      file.includes('terminal') ? page.replace('<html ', '<html data-shell="bare" ') : page,
    ]),
  );

  function dist(files: Record<string, string>) {
    const root = mkdtempSync(join(tmpdir(), 'prova-'));

    made.push(root);
    for (const [file, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }

    return root;
  }

  afterAll(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

  it('lê os valores do .env.prova', () => {
    expect(provaValues('.env.prova')).toEqual([
      'prova-service-id',
      'prova-template-id',
      'prova-public-key',
    ]);
    expect(provaValues('nao-existe.env')).toEqual([]);
  });

  it('dist limpo passa; valor de prova num JS de /static é acusado, sem repetir o valor', () => {
    const clean = dist({ ...base, 'static/a.js': 'const a = "x";' });
    const dirty = dist({ ...base, 'static/a.js': 'const s = "prova-service-id";' });

    expect(checkDist(clean, '.env.prova')).toEqual([]);
    expect(checkDist(dirty, '.env.prova')).toEqual([
      'static/a.js: contém um valor de prova do .env.prova',
    ]);
  });
});

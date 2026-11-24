// T5.1 (TD-009): `vite build` e `vite build --mode prova` têm a mesma configuração, salvo o modo, a
// pasta de saída, o `__PROVA__` e o que o plugin faz com a rota de prova. O publicado nunca a contém.
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import { provaValues } from './checkDist.mjs';
import config from '../vite.config';
import { emailEnvWarning, emailEnvWarningPlugin, missingEmailEnv } from './emailEnv';
import { PUBLIC_BY_DESIGN } from './secretScan';
import { allRoutes } from '../src/data/routes';
import { nestedConfig, prerenderPaths } from './prerender';

type Mode = 'production' | 'prova';

const resolve = (mode: Mode) =>
  (config as unknown as (env: { command: string; mode: string }) => Record<string, unknown>)({
    command: 'build',
    mode,
  });

const pluginNames = (cfg: Record<string, unknown>) =>
  (cfg.plugins as unknown[]).flat().map((p) => (p as { name?: string }).name);

// `builtAt` (hora do build) muda a cada chamada; o resto de __BUILD__ não.
const comparable = (define: Record<string, string>) => {
  const { __PROVA__, __BUILD__, ...rest } = define;

  return { rest, build: { ...JSON.parse(__BUILD__), builtAt: null }, prova: __PROVA__ };
};

describe('configuração do build normal e do build de prova', () => {
  const normal = resolve('production');
  const prova = resolve('prova');

  it('mesmos plugins, na mesma ordem', () => {
    expect(pluginNames(prova)).toEqual(pluginNames(normal));
  });

  it('o define só difere em __PROVA__ (false no publicado, true na prova)', () => {
    const a = comparable(normal.define as Record<string, string>);
    const b = comparable(prova.define as Record<string, string>);

    expect(b.rest).toEqual(a.rest);
    expect(b.build).toEqual(a.build);
    expect(a.prova).toBe('false');
    expect(b.prova).toBe('true');
  });

  it('o build só difere na pasta de saída (dist x dist-prova)', () => {
    const { outDir: outNormal, ...restNormal } = normal.build as Record<string, unknown>;
    const { outDir: outProva, ...restProva } = prova.build as Record<string, unknown>;

    expect(outNormal).toBe('dist');
    expect(outProva).toBe('dist-prova');
    expect(restProva).toEqual(restNormal);
  });

  it('as demais chaves da configuração são as mesmas', () => {
    const strip = (cfg: Record<string, unknown>) =>
      Object.fromEntries(
        Object.entries(cfg).filter(
          ([key]) => !['plugins', 'define', 'build', 'resolve'].includes(key),
        ),
      );

    expect(strip(prova)).toEqual(strip(normal));
    expect(Object.keys(prova).sort()).toEqual(Object.keys(normal).sort());
  });
});

describe('alias da fixture de 500 só no modo prova (008, T6.1)', () => {
  const aliasOf = (mode: Mode) =>
    ((resolve(mode).resolve as { alias: { find: RegExp; replacement: string }[] }).alias ?? []) as {
      find: RegExp;
      replacement: string;
    }[];

  it('o build normal não tem alias; o de prova troca films.content e books.content', () => {
    expect(aliasOf('production')).toEqual([]);

    const prova = aliasOf('prova');
    const hit = (source: string) => prova.find((a) => a.find.test(source))?.replacement ?? '';

    expect(prova).toHaveLength(2);
    expect(hit('./films.content')).toMatch(/provaFilms\.ts$/);
    expect(hit('../../content/films.content')).toMatch(/provaFilms\.ts$/);
    expect(hit('./books.content')).toMatch(/provaBooks\.ts$/);
    expect(hit('./film.content')).toBe('');
    expect(hit('./booksFoo.content')).toBe('');
  });

  it('os adaptadores exportam films e books com 500 itens com o texto-marca', async () => {
    const { films } = await import('./fixtures/provaFilms');
    const { books } = await import('./fixtures/provaBooks');

    expect(films.itens).toHaveLength(500);
    expect(books.itens).toHaveLength(500);
    for (const item of [...films.itens, ...books.itens])
      expect(item.titulo).toContain('FIXTURE-500');
  });

  it('src/content/ segue sem fixture: as prateleiras reais continuam vazias', async () => {
    const { films } = await import('../src/content/films.content');
    const { books } = await import('../src/content/books.content');

    expect(films.itens).toHaveLength(0);
    expect(books.itens).toHaveLength(0);
  });

  it('o registro de prova troca só as duas prateleiras, e o guarda do build usa o dele', async () => {
    const { registry } = await import('../src/content/registry');
    const { provaRegistry } = await import('./provaAlias');
    const swapped = provaRegistry(registry);

    expect(swapped).toHaveLength(registry.length);
    for (const [i, entry] of swapped.entries()) {
      const same = entry.data === registry[i].data;

      expect(same).toBe(!/(films|books)\.content\.ts$/.test(entry.file));
    }
  });

  it('o build aninhado do pré-render recebe o mesmo alias', () => {
    const alias = aliasOf('prova');

    expect(nestedConfig('/raiz', {}, alias).resolve?.alias).toBe(alias);
    expect(nestedConfig('/raiz', {}).resolve?.alias).toEqual([]);
  });
});

describe('a rota /_prova só existe no build de prova', () => {
  it('está na tabela completa, fora do menu, oculta e marcada como prova', () => {
    const route = allRoutes.find((r) => r.id === 'prova');

    expect(route).toMatchObject({
      path: '/_prova',
      enPath: '/en/_prova',
      prova: true,
      hidden: true,
    });
    expect(route?.menu).toBeUndefined();
  });

  it('o plugin só a pré-renderiza com a opção (e a 404 e as demais ficam iguais)', () => {
    const without = prerenderPaths().map((p) => p.path);
    const withProva = prerenderPaths(true).map((p) => p.path);

    expect(without).not.toContain('/_prova');
    expect(without).not.toContain('/en/_prova');
    expect(withProva).toEqual(expect.arrayContaining(['/_prova', '/en/_prova']));
    expect(withProva).toHaveLength(without.length + 2);
  });
});

describe('.env.prova e aviso de build sem variáveis (T1.5, R-006)', () => {
  const file = join(process.cwd(), '.env.prova');
  const parsed = Object.fromEntries(provaValues(file));

  it('o .env.prova tem os três IDs, todos com prefixo prova-', () => {
    expect(Object.keys(parsed).sort()).toEqual([...PUBLIC_BY_DESIGN].sort());
    for (const value of Object.values(parsed)) expect(value).toMatch(/^prova-/);
  });

  it('o vite lê o .env.prova só no modo prova, sobrepondo o .env', () => {
    // O vitest já põe o `.env` local em process.env (que vence os arquivos): isola numa pasta.
    const saved = PUBLIC_BY_DESIGN.map((name) => [name, process.env[name]] as const);
    const dir = mkdtempSync(join(tmpdir(), 'envprova-'));

    try {
      for (const name of PUBLIC_BY_DESIGN) delete process.env[name];
      writeFileSync(join(dir, '.env'), 'VITE_EMAILJS_SERVICE_ID=do-env');
      copyFileSync(file, join(dir, '.env.prova'));

      expect(loadEnv('prova', dir, 'VITE_EMAILJS_')).toMatchObject(parsed);
      expect(loadEnv('production', dir, 'VITE_EMAILJS_')).toEqual({
        VITE_EMAILJS_SERVICE_ID: 'do-env',
      });
    } finally {
      for (const [name, value] of saved) if (value !== undefined) process.env[name] = value;
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('sem variáveis, o aviso lista as três; com elas, some', () => {
    expect(missingEmailEnv({})).toEqual(PUBLIC_BY_DESIGN);
    expect(missingEmailEnv({ ...parsed, VITE_EMAILJS_PUBLIC_KEY: '  ' })).toEqual([
      'VITE_EMAILJS_PUBLIC_KEY',
    ]);
    expect(missingEmailEnv(parsed)).toEqual([]);
    expect(emailEnvWarning(missingEmailEnv({}))).toContain('VITE_EMAILJS_SERVICE_ID');
  });

  it('o plugin avisa (sem falhar) fora do modo prova e fica mudo na prova', () => {
    const run = (mode: string, env: Record<string, string>) => {
      const saved = PUBLIC_BY_DESIGN.map((name) => [name, process.env[name]] as const);

      for (const name of PUBLIC_BY_DESIGN) delete process.env[name];
      Object.assign(process.env, env);

      const warn = vi.fn();
      const hook = emailEnvWarningPlugin().configResolved as (c: unknown) => void;

      try {
        hook({ mode, envDir: tmpdir(), root: tmpdir(), logger: { warn } });
      } finally {
        for (const [name, value] of saved) {
          if (value === undefined) delete process.env[name];
          else process.env[name] = value;
        }

        for (const name of Object.keys(env))
          if (!PUBLIC_BY_DESIGN.includes(name)) delete process.env[name];
      }

      return warn;
    };

    expect(run('production', {})).toHaveBeenCalledTimes(1);
    expect(run('production', parsed)).not.toHaveBeenCalled();
    expect(run('prova', {})).not.toHaveBeenCalled();
  });
});

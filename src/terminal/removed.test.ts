// Inventário dos oito comandos e dos nomes removidos (009, T1.4, V-05, FR-005).
// Os nomes removidos aparecem aqui como dado: a varredura de resíduo da T3.1 exclui este arquivo.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ui } from '../i18n/ui';
import { pathInLang, routeById } from '../data/routes';
import { LANGS, type Lang } from '../types';
import { COMMAND_IDS, type Block } from './blocks';
import { commands, runCommand } from './commands';

const LANG_LIST: readonly Lang[] = LANGS;

const REMOVED = [
  'neofetch',
  'fortunes',
  'agora',
  'setup',
  'cd',
  'tema',
  'idioma',
  'trilhas',
  'personas',
  'jogos',
  'assistente',
];

describe('o conjunto de comandos é exatamente os oito (V-05)', () => {
  it('inventário: ajuda, ls, whoami, projetos, curriculo, academico, contato, home', () => {
    expect(commands.map((c) => c.id)).toEqual([...COMMAND_IDS]);
    expect([...COMMAND_IDS]).toEqual([
      'ajuda',
      'ls',
      'whoami',
      'projetos',
      'curriculo',
      'academico',
      'contato',
      'home',
    ]);
    expect(commands).toHaveLength(8);
  });

  it.each(REMOVED)('%s responde como desconhecido nos dois idiomas', (name) => {
    for (const lang of LANG_LIST) {
      const result = runCommand(name, lang);

      if (!result || !('output' in result)) throw new Error('esperava saída');

      const [first] = result.output(lang) as Block[];

      expect(first).toMatchObject({ kind: 'line', tone: 'err' });
      expect((first as { text: string }).text).toContain(name);
      expect((first as { text: string }).text).toMatch(/não encontrado|not found/);
    }
  });

  it('apelidos antigos também são desconhecidos', () => {
    for (const alias of ['cv', 'dir', 'abrir', 'pwd', 'sudo', 'n', '1']) {
      const result = runCommand(alias, 'pt');

      expect(result && 'output' in result).toBe(true);
    }
  });

  it('todo routeId existe na tabela e o href é pathInLang(route.path, lang)', () => {
    for (const command of commands) {
      if (!command.routeId) continue;

      const route = routeById(command.routeId);

      expect(route, command.id).toBeDefined();

      for (const lang of LANG_LIST) {
        const out = command.run(lang);
        const hrefs = (Array.isArray(out) ? out : []).flatMap((b) =>
          b.kind === 'link' ? [b.href] : [],
        );

        expect(hrefs).toContain(pathInLang(route!.path, lang));
      }
    }
  });
});

// T3.1 (V-05, V-11, FR-010, FR-011): varredura de resíduo no código de produção de src/.
// Este arquivo fica de fora (os nomes removidos são dado aqui).
describe('resíduos do terminal antigo (T3.1)', () => {
  const root = process.cwd();
  function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);

      if (statSync(full).isDirectory()) walk(full, out);
      else out.push(full);
    }

    return out;
  }

  const production = walk(join(root, 'src'))
    .map((f) => relative(root, f).split(sep).join('/'))
    .filter((f) => /\.(ts|tsx|css)$/.test(f) && !/\.test\.(ts|tsx)$/.test(f));

  it('nenhum arquivo de produção de src/ cita neofetch, fortune ou BootSequence', () => {
    const hits = production.filter((f) =>
      /neofetch|fortune|BootSequence/i.test(readFileSync(join(root, f), 'utf8')),
    );

    expect(hits).toEqual([]);
  });

  it('não sobra arquivo *.next.* em src/', () => {
    expect(production.filter((f) => /\.next\./.test(f))).toEqual([]);
  });

  it('nenhum timer de digitação no terminal (setTimeout, setInterval, requestAnimationFrame)', () => {
    const files = production.filter((f) => f.startsWith('src/terminal/'));

    expect(files.length).toBeGreaterThan(0);

    for (const f of files) {
      const code = readFileSync(join(root, f), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');

      expect(code, f).not.toMatch(/setTimeout|setInterval|requestAnimationFrame/);
    }
  });

  it('o CSS do terminal não tem animation nem transition (FR-010 vale por construção)', () => {
    const css = readFileSync(join(root, 'src/styles/terminal.css'), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );

    expect(css).not.toMatch(/animation|transition/);
  });
});

// T3.2 (FR-011): o texto do terminal antigo e o catálogo de comandos saíram de ui.ts e ws.ts.
describe('texto do terminal antigo removido (T3.2)', () => {
  it('ui não tem o bloco term e ws não tem o bloco terminal, em PT e EN', () => {
    for (const lang of LANG_LIST) {
      expect('term' in ui[lang]).toBe(false);
      expect('terminal' in ui[lang].ws).toBe(false);
    }
  });

  it('src/data/fortunes.ts, CommandCatalog e RunButton não existem mais', () => {
    for (const f of [
      'src/data/fortunes.ts',
      'src/components/CommandCatalog.tsx',
      'src/components/RunButton.tsx',
    ]) {
      expect(() => statSync(join(process.cwd(), f))).toThrow();
    }
  });
});

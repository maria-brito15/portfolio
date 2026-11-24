// Inventário dos oito comandos e dos nomes removidos (009, T1.4, V-05, FR-005).
// Os nomes removidos aparecem aqui como dado: a varredura de resíduo da T3.1 exclui este arquivo.
import { pathInLang, routeById } from '../data/routes';
import { LANGS, type Lang } from '../types';
import { COMMAND_IDS, type Block } from './blocks';
import { commands, runCommand } from './commands.next';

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

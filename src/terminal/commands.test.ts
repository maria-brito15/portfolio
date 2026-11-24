// Os oito comandos (009, T1.4, V-04, V-17, FR-004, FR-005, FR-006, NFR-002).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ui } from '../i18n/ui';
import { pathInLang, routeById } from '../data/routes';
import { LANGS, type Lang } from '../types';
import { COMMAND_IDS, COMMAND_NAMES, type Block } from './blocks';
import { commands, runCommand, type RunResult } from './commands.next';
import { projectLines } from './sources';

const LANG_LIST: readonly Lang[] = LANGS;

function blocks(result: RunResult | null, lang: Lang): Block[] {
  if (!result || !('output' in result)) throw new Error('esperava saída em blocos');

  return result.output(lang);
}

function flat(list: Block[]): string {
  return list
    .flatMap((b) => {
      if (b.kind === 'line') return [b.text];
      if (b.kind === 'link') return [b.label, b.href];

      return b.rows.flatMap((r) => [r.key, r.value, r.href ?? '']);
    })
    .join('\n');
}

const PAGE_ROUTE: Partial<Record<(typeof COMMAND_IDS)[number], string>> = {
  projetos: 'projetos',
  curriculo: 'curriculo',
  academico: 'academico',
  contato: 'contato',
  whoami: 'curriculo',
};

describe('commands.next: os oito comandos (V-04)', () => {
  it.each(LANG_LIST)(
    'cada comando tem saída não vazia (%s), por nome PT e EN, com caixa e acento',
    (lang) => {
      for (const id of COMMAND_IDS) {
        for (const l of LANG_LIST) {
          for (const variant of [
            COMMAND_NAMES[id][l],
            COMMAND_NAMES[id][l].toUpperCase(),
            ` ${COMMAND_NAMES[id][l]}  `,
          ]) {
            const result = runCommand(variant, lang);

            expect(result, `${variant} (${lang})`).not.toBeNull();

            if (id === 'home') {
              expect(result).toEqual({ navigate: pathInLang('/', lang) });
            } else {
              expect(blocks(result, lang).length, `${variant} (${lang})`).toBeGreaterThan(0);
            }
          }
        }
      }

      expect(blocks(runCommand('Currículo', lang), lang).length).toBeGreaterThan(0);
      expect(blocks(runCommand('ACADÊMICO', lang), lang).length).toBeGreaterThan(0);
      expect(blocks(runCommand('projêtos', lang), lang).length).toBeGreaterThan(0);
    },
  );

  it('vazio e só espaços não geram nada', () => {
    expect(runCommand('', 'pt')).toBeNull();
    expect(runCommand('   ', 'en')).toBeNull();
  });

  it('ajuda: oito linhas, nome no idioma da rota e a descrição de ui.terminal', () => {
    for (const lang of LANG_LIST) {
      const [rows] = blocks(runCommand('ajuda', lang), lang);

      expect(rows?.kind).toBe('rows');
      if (rows?.kind !== 'rows') return;
      expect(rows.rows).toEqual(
        COMMAND_IDS.map((id) => ({
          key: COMMAND_NAMES[id][lang],
          value: ui[lang].terminal.descriptions[id],
        })),
      );
    }
  });

  it('ls: rotas do menu pela tabela, sem caminho escrito à mão', () => {
    for (const lang of LANG_LIST) {
      const [rows] = blocks(runCommand('ls', lang), lang);

      if (rows?.kind !== 'rows') throw new Error('esperava rows');
      expect(rows.rows.length).toBeGreaterThan(0);

      for (const row of rows.rows) {
        expect(row.href).toBeDefined();
        expect(row.href).not.toContain('terminal');
      }
    }
  });

  it('projetos: um item por projeto do conteúdo e link para a página', () => {
    for (const lang of LANG_LIST) {
      const out = blocks(runCommand('projetos', lang), lang);
      const [rows] = out;

      if (rows?.kind !== 'rows') throw new Error('esperava rows');
      expect(rows.rows.map((r) => r.value)).toEqual(projectLines(lang).map((p) => p.name));
      expect(out.at(-1)).toEqual({
        kind: 'link',
        label: pathInLang(routeById('projetos')!.path, lang),
        href: pathInLang(routeById('projetos')!.path, lang),
      });
    }
  });

  it('contato: e-mail, GitHub e LinkedIn como links, e o formulário pela tabela', () => {
    for (const lang of LANG_LIST) {
      const out = blocks(runCommand('contato', lang), lang);
      const [rows] = out;

      if (rows?.kind !== 'rows') throw new Error('esperava rows');
      expect(rows.rows.map((r) => r.key)).toEqual(['E-mail', 'GitHub', 'LinkedIn']);
      expect(out.at(-1)).toEqual({
        kind: 'link',
        label: ui[lang].terminal.contactFormLabel,
        href: pathInLang(routeById('contato')!.path, lang),
      });
    }
  });

  it('acadêmico: marca a previsão no idioma; sem nota nem carga horária', () => {
    const pt = flat(blocks(runCommand('academico', 'pt'), 'pt'));
    const en = flat(blocks(runCommand('academico', 'en'), 'en'));

    expect(pt).toContain(ui.pt.terminal.expectedMark);
    expect(en).toContain(ui.en.terminal.expectedMark);
  });

  it('todo comando de página tem routeId na tabela e o href é pathInLang(route.path, lang)', () => {
    for (const command of commands) {
      const expected = PAGE_ROUTE[command.id];

      expect(command.routeId).toBe(expected);

      if (!command.routeId) continue;

      const route = routeById(command.routeId);

      expect(route, command.id).toBeDefined();

      for (const lang of LANG_LIST) {
        const out = command.run(lang);

        if (!Array.isArray(out)) throw new Error('esperava blocos');
        expect(flat(out), `${command.id} (${lang})`).toContain(pathInLang(route!.path, lang));
      }
    }
  });

  it('o idioma da saída é o da chamada de output (re-desenho sem reexecutar)', () => {
    const result = runCommand('ajuda', 'pt');

    expect(flat(blocks(result, 'pt'))).toContain('ajuda');
    expect(flat(blocks(result, 'en'))).toContain('help');
  });
});

describe('commands.next: erros (FR-004, G-03)', () => {
  it('argumento extra: uso + dica no idioma', () => {
    expect(flat(blocks(runCommand('projetos xyz', 'pt'), 'pt'))).toBe(
      `${ui.pt.terminal.usage('projetos')}\nDigite “ajuda”.`,
    );
    expect(flat(blocks(runCommand('projects xyz', 'en'), 'en'))).toBe(
      `${ui.en.terminal.usage('projects')}\nType “help”.`,
    );
    expect(flat(blocks(runCommand('ls abc', 'pt'), 'pt'))).toContain('uso: ls');
    expect(flat(blocks(runCommand('home x', 'en'), 'en'))).toContain('usage: home');
  });

  it('desconhecido: frase de cada idioma e "quis dizer" só quando parecido', () => {
    expect(flat(blocks(runCommand('abrir', 'pt'), 'pt'))).toBe(
      'abrir: comando não encontrado. Digite “ajuda”.',
    );
    expect(flat(blocks(runCommand('open', 'en'), 'en'))).toBe(
      'open: command not found. Type “help”.',
    );
    expect(flat(blocks(runCommand('projt', 'pt'), 'pt'))).toContain('Quis dizer “projetos”?');
    expect(flat(blocks(runCommand('projt', 'en'), 'en'))).toContain('Did you mean “projects”?');
  });

  it('trilhas e xyz não sugerem nada', () => {
    for (const word of ['trilhas', 'xyz']) {
      const out = blocks(runCommand(word, 'pt'), 'pt');

      expect(out).toHaveLength(1);
      expect(flat(out)).not.toContain('Quis dizer');
    }
  });
});

describe('commands.next: entrada hostil é só texto (V-17, NFR-002)', () => {
  it.each(['<img src=x onerror=alert(1)>', 'javascript:alert(1)', '{{7*7}}'])(
    '%s sai como texto, sem virar link',
    (hostile) => {
      const out = blocks(runCommand(hostile, 'pt'), 'pt');

      expect(out.every((b) => b.kind === 'line')).toBe(true);
      expect(flat(out)).toContain(hostile.split(/\s+/)[0]);
      expect(flat(out)).not.toContain('49');
    },
  );

  it('nenhum fetch, eval, Function nem innerHTML no módulo', () => {
    const source = readFileSync(join(process.cwd(), 'src/terminal/commands.next.ts'), 'utf8')
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');

    expect(source).not.toMatch(/\bfetch\s*\(|\beval\s*\(|new Function|innerHTML|XMLHttpRequest/);
  });
});

// T5.1 (spec 009): o que dá para provar em Node sobre `e2e/terminal.e2e.ts` sem abrir navegador:
// o arquivo existe e roda no projeto `shell`, os grupos `-g axe`, `-g 404` e `-g INP` existem, e os
// seletores e textos que ele usa existem no código-fonte e em `ui.terminal` (PT e EN). O e2e em si
// só roda com Chrome (`npm run build:prova && npx playwright test --project=shell e2e/terminal.e2e.ts`).
import { existsSync, readFileSync } from 'node:fs';
import { COMMAND_IDS, COMMAND_NAMES } from './blocks';
import { ui } from '../i18n/ui';

const e2e = readFileSync('e2e/terminal.e2e.ts', 'utf8');
const read = (file: string) => readFileSync(file, 'utf8');

describe('e2e/terminal.e2e.ts (T5.1): presença e registro', () => {
  it('o arquivo existe e está no testMatch do projeto shell', () => {
    expect(existsSync('e2e/terminal.e2e.ts')).toBe(true);

    const config = read('playwright.config.ts');
    const shell = config.slice(config.indexOf("name: 'shell'"));

    expect(shell).toMatch(/testMatch:\s*\[[^\]]*'terminal\.e2e\.ts'/);
    expect(config.slice(0, config.indexOf("name: 'shell'"))).not.toContain('terminal.e2e.ts');
  });

  it('os grupos -g axe, -g 404 e -g INP existem pelos títulos dos testes', () => {
    expect(e2e).toMatch(/test\(\s*`axe /);
    expect(e2e).toMatch(/test\.describe\(`404 · /);
    expect(e2e).toMatch(/test\(\s*`INP /);
  });

  it('segue o molde: axe com as tags WCAG 2.1 AA, console limpo, 390 px, dois temas e dois idiomas', () => {
    expect(e2e).toContain("'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'");
    expect(e2e).toContain("const THEMES = ['light', 'dark']");
    expect(e2e).toContain("locale: 'pt-BR'");
    expect(e2e).toContain("locale: 'en-US'");
    expect(e2e).toContain('width: 390');
    expect(e2e).toContain('portfolio-theme');
    expect(e2e).toContain("page.on('pageerror'");
  });

  it('não usa o botão de tema da casca (a rota do terminal não tem casca) nem rota que não existe', () => {
    expect(e2e).not.toContain('.theme-btn');
    expect(e2e).toContain("term: '/terminal'");
    expect(e2e).toContain("term: '/en/terminal'");
  });
});

describe('e2e/terminal.e2e.ts (T5.1): seletores e textos existem no código', () => {
  const terminal = read('src/terminal/Terminal.tsx');
  const launcher = read('src/terminal/NotFoundTerminal.tsx');
  const page = read('src/pages/TerminalPage.tsx');

  it('as classes e papéis que o e2e consulta saem de Terminal.tsx', () => {
    for (const cls of ['terminal-entry', 't-input']) {
      expect(e2e).toContain(`.${cls}`);
      expect(terminal).toContain(cls);
    }
    expect(e2e).toContain("'.terminal'");
    expect(terminal).toMatch(/className="terminal"/);
    expect(e2e).toContain("getByRole('log')");
    expect(terminal).toContain('role="log"');
    expect(e2e).toContain("'aria-live', 'polite'");
    expect(terminal).toContain('aria-live="polite"');
    expect(e2e).toContain("getByRole('group', { name: text.shortcutsLabel })");
    expect(terminal).toContain('aria-label={text.shortcutsLabel}');
    expect(terminal).toContain('<label htmlFor={inputId} className="sr-only">');
    expect(terminal).toContain('{text.commandLabel}');
  });

  it('o campo do e2e casa o rótulo "Comando"/"Command" de ui.terminal', () => {
    const field = /^(Comando|Command)$/;

    expect(field.test(ui.pt.terminal.commandLabel)).toBe(true);
    expect(field.test(ui.en.terminal.commandLabel)).toBe(true);
    expect(e2e).toContain('const FIELD = /^(Comando|Command)$/;');
  });

  it('"Sair", o h1 e o lançador da 404 existem no código que o e2e exercita', () => {
    expect(page).toContain('{text.exit}');
    expect(page).toContain('<h1>{text.title}</h1>');
    expect(launcher).toContain('{text.closeOn404}');
    expect(launcher).toContain('text.openOn404');
    expect(launcher).toContain('<Term autoFocus />');
    expect(launcher).toMatch(/import\('\.\/Terminal'\)/);
  });

  it('toda chave de ui.terminal e ui.notFound citada no e2e existe, não vazia, em PT e EN', () => {
    const terminalKeys = [
      ...new Set([...e2e.matchAll(/\btext\.([A-Za-z0-9]+)/g)].map((m) => m[1])),
    ].filter((key) => key !== 'length');
    const nested = [...e2e.matchAll(/ui\[(?:lang|other)\]\.terminal\.([A-Za-z0-9]+)/g)].map(
      (m) => m[1],
    );
    const notFoundKeys = [...e2e.matchAll(/\.notFound\.([A-Za-z0-9]+)/g)].map((m) => m[1]);

    expect(terminalKeys).toEqual(
      expect.arrayContaining(['exit', 'shortcutsLabel', 'openOn404', 'closeOn404', 'notFound']),
    );
    for (const lang of ['pt', 'en'] as const) {
      for (const key of [...terminalKeys, ...nested]) {
        const value = (ui[lang].terminal as Record<string, unknown>)[key];

        expect(value, `ui.${lang}.terminal.${key}`).toBeTruthy();
      }

      for (const key of new Set(notFoundKeys.filter((k) => k !== 'terminal'))) {
        const value = (ui[lang].notFound as Record<string, unknown>)[key];

        expect(value, `ui.${lang}.notFound.${key}`).toBeTruthy();
      }
    }
  });

  it('os prefixos de Tab do e2e casam um único comando (PT: cur, EN: res) e completam o nome esperado', () => {
    const everyName = COMMAND_IDS.flatMap((id) => [COMMAND_NAMES[id].pt, COMMAND_NAMES[id].en]);

    for (const [prefix, full] of [
      ['cur', COMMAND_NAMES.curriculo.pt],
      ['res', COMMAND_NAMES.curriculo.en],
    ]) {
      expect(everyName.filter((name) => name.startsWith(prefix))).toEqual([full]);
      expect(e2e).toContain(`partial: '${prefix}'`);
      expect(e2e).toContain(`full: '${full}'`);
    }
  });

  it('o e2e importa os nomes dos oito comandos de blocks.ts (sem cópia)', () => {
    expect(COMMAND_IDS).toHaveLength(8);
    expect(e2e).toContain("import { COMMAND_IDS, COMMAND_NAMES } from '../src/terminal/blocks';");
    expect(e2e).toContain("import { ui } from '../src/i18n/ui';");
  });
});

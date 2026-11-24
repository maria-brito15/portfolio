import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  clip,
  initialState,
  MAX_ENTRIES,
  MAX_HISTORY,
  MAX_INPUT,
  tabComplete,
  terminalReducer,
  type TerminalAction,
  type TerminalState,
} from './useTerminal.next';

const run = (state: TerminalState, ...actions: TerminalAction[]) =>
  actions.reduce(terminalReducer, state);

const type = (state: TerminalState, text: string, lang: 'pt' | 'en' = 'pt') =>
  run(state, { type: 'change', value: text }, { type: 'submit', lang });

describe('histórico (↑/↓, TD-005)', () => {
  it('↑ percorre do mais recente ao mais antigo e para no primeiro', () => {
    let s = type(type(type(initialState, 'ajuda'), 'ls'), 'home');

    s = run(s, { type: 'up' });
    expect(s.value).toBe('home');
    s = run(s, { type: 'up' });
    expect(s.value).toBe('ls');
    s = run(s, { type: 'up' }, { type: 'up' });
    expect(s.value).toBe('ajuda');
  });

  it('↓ volta e, no fim, restaura o rascunho', () => {
    let s = type(type(initialState, 'ajuda'), 'ls');

    s = run(s, { type: 'change', value: 'projet' }, { type: 'up' }, { type: 'up' });
    expect(s.value).toBe('ajuda');
    s = run(s, { type: 'down' });
    expect(s.value).toBe('ls');
    s = run(s, { type: 'down' });
    expect(s.value).toBe('projet');
    expect(s.cursor).toBeNull();
    expect(run(s, { type: 'down' })).toBe(s);
  });

  it('sem histórico, ↑ não faz nada', () => {
    expect(run(initialState, { type: 'up' })).toBe(initialState);
  });

  it('entrada vazia ou só espaços não entra no registro nem no histórico', () => {
    const s = type(type(initialState, ''), '   ');

    expect(s.entries).toHaveLength(0);
    expect(s.history).toHaveLength(0);
    expect(s.value).toBe('');
  });

  it('não repete a digitação anterior no histórico, mas registra a entrada', () => {
    const s = type(type(type(initialState, 'ajuda'), 'ajuda'), 'ls');

    expect(s.history).toEqual(['ajuda', 'ls']);
    expect(s.entries).toHaveLength(3);
    expect(type(s, 'ajuda').history).toEqual(['ajuda', 'ls', 'ajuda']);
  });

  it('digitar depois de navegar sai do histórico', () => {
    const s = run(type(initialState, 'ajuda'), { type: 'up' }, { type: 'change', value: 'ajudas' });

    expect(s.cursor).toBeNull();
    expect(s.value).toBe('ajudas');
  });

  it('guarda só as últimas 50 digitações e no máximo 50 entradas (a 51ª derruba a mais antiga)', () => {
    let s = initialState;

    for (let i = 1; i <= MAX_ENTRIES + 1; i++) s = type(s, `x${i}`);

    expect(s.entries).toHaveLength(MAX_ENTRIES);
    expect(s.entries[0].input).toBe('x2');
    expect(s.entries[MAX_ENTRIES - 1].input).toBe(`x${MAX_ENTRIES + 1}`);
    expect(s.history).toHaveLength(MAX_HISTORY);
    expect(s.history[0]).toBe('x2');
  });
});

describe('Enter (submit)', () => {
  it('registra a entrada com id crescente e saída por idioma', () => {
    const s = type(type(initialState, 'ajuda'), 'projetos');

    expect(s.entries.map((e) => e.id)).toEqual([1, 2]);
    expect(s.entries[0].input).toBe('ajuda');
    expect(s.entries[0].output('pt').length).toBeGreaterThan(0);
    expect(s.entries[0].output('en').length).toBeGreaterThan(0);
    expect(s.value).toBe('');
  });

  it('comando desconhecido também entra, com a saída de erro', () => {
    const s = type(initialState, 'xyz');

    expect(s.entries).toHaveLength(1);
    expect(JSON.stringify(s.entries[0].output('pt'))).toContain('xyz');
  });

  it('home (navegação) entra no registro com a linha de abertura', () => {
    const s = type(initialState, 'home');

    expect(s.entries).toHaveLength(1);
    expect(s.entries[0].output('en')).toEqual([{ kind: 'line', text: 'Opening…', tone: 'dim' }]);
  });
});

describe('Tab (TD-004)', () => {
  it('um candidato completa', () => {
    expect(tabComplete('projet', 'pt')).toEqual({ value: 'projetos', candidates: [] });
    expect(
      run(initialState, { type: 'change', value: 'projet' }, { type: 'tab', lang: 'pt' }).value,
    ).toBe('projetos');
  });

  it('vários candidatos completam até o prefixo comum e listam no registro', () => {
    const s = run(initialState, { type: 'change', value: 'p' }, { type: 'tab', lang: 'pt' });

    expect(s.value).toBe('proje'); // prefixo comum de projetos e projects
    expect(s.entries).toHaveLength(1);
    expect(s.entries[0].input).toBe('p');
    expect(JSON.stringify(s.entries[0].output('pt'))).toContain('Candidatos:');
    expect(JSON.stringify(s.entries[0].output('en'))).toContain('Candidates:');
    expect(JSON.stringify(s.entries[0].output('pt'))).toContain('projetos');
    expect(JSON.stringify(s.entries[0].output('pt'))).toContain('projects');
    expect(s.history).toHaveLength(0);
  });

  it('ambíguo sem avanço mantém o texto e ainda lista', () => {
    const s = run(initialState, { type: 'change', value: 'c' }, { type: 'tab', lang: 'pt' });

    expect(s.value).toBe('c');
    expect(s.entries).toHaveLength(1);
  });

  it('sem candidato ou campo vazio devolve "não tratou" e não muda o estado', () => {
    expect(tabComplete('xyz', 'pt')).toBeNull();
    expect(tabComplete('', 'pt')).toBeNull();
    expect(tabComplete('   ', 'pt')).toBeNull();

    const s = run(initialState, { type: 'change', value: 'xyz' });

    expect(run(s, { type: 'tab', lang: 'pt' })).toBe(s);
    expect(run(initialState, { type: 'tab', lang: 'pt' })).toBe(initialState);
  });

  it('idioma da rota primeiro: em EN, "p" completa até o mesmo prefixo e lista projects antes', () => {
    const s = run(initialState, { type: 'change', value: 'p' }, { type: 'tab', lang: 'en' });

    expect(JSON.stringify(s.entries[0].output('en'))).toMatch(/projects.*projetos/);
  });
});

describe('limite de 200 caracteres', () => {
  it('corta o texto colado', () => {
    const s = run(initialState, { type: 'change', value: 'a'.repeat(MAX_INPUT + 50) });

    expect(s.value).toHaveLength(MAX_INPUT);
    expect(clip('abc')).toBe('abc');
  });
});

describe('módulo', () => {
  const source = readFileSync('src/terminal/useTerminal.next.ts', 'utf8');

  it('sem timer de digitação, sem armazenamento, sem fetch, sem conteúdo', () => {
    expect(source).not.toMatch(/setTimeout|setInterval|requestAnimationFrame/);
    expect(source).not.toMatch(/localStorage|sessionStorage|fetch\(/);
    expect(source).not.toMatch(/src\/content|\.\.\/content/);
  });
});

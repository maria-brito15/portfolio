// Estado do terminal novo (009, TD-004, TD-005): reducer puro e testável sem DOM, mais o hook
// fino que o liga ao React. Estado local ao componente: sem provedor, sem armazenamento, sem
// timer de digitação. Renomeado para `useTerminal.ts` na T3.1.
import { useCallback, useReducer } from 'react';
import { ui } from '../i18n/ui';
import type { Lang } from '../types';
import type { Block, Entry } from './blocks';
import { runCommand } from './commands.next';
import { candidates, commonPrefix } from './match';

export const MAX_ENTRIES = 50;
export const MAX_HISTORY = 50;
export const MAX_INPUT = 200;

export type TerminalState = {
  entries: Entry[];
  nextId: number;
  history: string[];
  value: string;
  // Posição no histórico (0 = a mais antiga) ou `null` quando se digita o texto atual.
  cursor: number | null;
  // Texto que estava sendo digitado ao entrar no histórico; ↓ no fim o restaura.
  draft: string;
};

export type TerminalAction =
  | { type: 'change'; value: string }
  | { type: 'submit'; lang: Lang }
  | { type: 'up' }
  | { type: 'down' }
  | { type: 'tab'; lang: Lang };

export const initialState: TerminalState = {
  entries: [],
  nextId: 1,
  history: [],
  value: '',
  cursor: null,
  draft: '',
};

// Corta o texto colado em `MAX_INPUT` (o `maxLength` do campo cobre a digitação).
export const clip = (value: string) => value.slice(0, MAX_INPUT);

// Resultado do Tab: `null` quando não há o que completar (o componente não chama
// `preventDefault` e o foco segue); senão o texto novo e, se ambíguo, os candidatos.
export function tabComplete(
  value: string,
  lang: Lang,
): { value: string; candidates: string[] } | null {
  const found = candidates(value, lang);

  if (found.length === 0) return null;
  if (found.length === 1) return { value: found[0], candidates: [] };

  const prefix = commonPrefix(found);

  return { value: prefix.length > value.length ? prefix : value, candidates: found };
}

const append = (state: TerminalState, entry: Omit<Entry, 'id'>): Entry[] =>
  [...state.entries, { ...entry, id: state.nextId }].slice(-MAX_ENTRIES);

export function terminalReducer(state: TerminalState, action: TerminalAction): TerminalState {
  switch (action.type) {
    case 'change':
      return { ...state, value: clip(action.value), cursor: null, draft: '' };

    case 'submit': {
      const input = state.value.trim();
      const ran = runCommand(input, action.lang);

      // Vazio não entra no registro, no histórico nem é anunciado.
      if (!ran) return { ...state, value: '', cursor: null, draft: '' };

      const output =
        'output' in ran
          ? ran.output
          : (l: Lang): Block[] => [{ kind: 'line', text: ui[l].terminal.opening, tone: 'dim' }];
      const history =
        state.history[state.history.length - 1] === input
          ? state.history
          : [...state.history, input].slice(-MAX_HISTORY);

      return {
        entries: append(state, { input, output }),
        nextId: state.nextId + 1,
        history,
        value: '',
        cursor: null,
        draft: '',
      };
    }

    case 'up': {
      if (state.history.length === 0) return state;

      const cursor =
        state.cursor === null ? state.history.length - 1 : Math.max(state.cursor - 1, 0);

      return {
        ...state,
        cursor,
        draft: state.cursor === null ? state.value : state.draft,
        value: state.history[cursor],
      };
    }

    case 'down': {
      if (state.cursor === null) return state;

      if (state.cursor >= state.history.length - 1) {
        return { ...state, cursor: null, value: state.draft, draft: '' };
      }

      const cursor = state.cursor + 1;

      return { ...state, cursor, value: state.history[cursor] };
    }

    case 'tab': {
      const done = tabComplete(state.value, action.lang);

      if (!done) return state;

      const next = { ...state, value: done.value, cursor: null, draft: '' };

      if (done.candidates.length === 0) return next;

      // Vários candidatos: uma linha no registro (anunciada), com o texto digitado como eco.
      const list = done.candidates.join('  ');

      return {
        ...next,
        entries: append(state, {
          input: state.value,
          output: (l) => [{ kind: 'line', text: `${ui[l].terminal.candidates} ${list}` }],
        }),
        nextId: state.nextId + 1,
      };
    }
  }
}

type Options = {
  lang: Lang;
  // Chamado quando o comando é de navegação (`home`); o componente decide como navegar.
  onNavigate?: (href: string) => void;
};

export function useTerminal({ lang, onNavigate }: Options) {
  const [state, dispatch] = useReducer(terminalReducer, initialState);

  const change = useCallback((value: string) => dispatch({ type: 'change', value }), []);

  const submit = useCallback(() => {
    const ran = runCommand(state.value, lang);

    dispatch({ type: 'submit', lang });
    if (ran && 'navigate' in ran) onNavigate?.(ran.navigate);
  }, [state.value, lang, onNavigate]);

  // Devolve `true` quando a tecla foi tratada (o componente chama `preventDefault`) e
  // `false` quando o Tab deve seguir o foco (campo vazio ou sem candidato).
  const tab = useCallback((): boolean => {
    if (!tabComplete(state.value, lang)) return false;

    dispatch({ type: 'tab', lang });

    return true;
  }, [state.value, lang]);

  const up = useCallback(() => dispatch({ type: 'up' }), []);
  const down = useCallback(() => dispatch({ type: 'down' }), []);

  return { entries: state.entries, value: state.value, change, submit, tab, up, down };
}

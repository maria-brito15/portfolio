// @vitest-environment jsdom
// T2.3 (V-14, FR-013, TD-012, G-10): dica de primeira visita.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// O snapshot é guardado por módulo (uma "visita"); cada teste recarrega o módulo.
async function load() {
  vi.resetModules();

  return import('./hint');
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('dica de primeira visita (V-14)', () => {
  it('1ª visita mostra; a 2ª não', async () => {
    let hint = await load();
    const first = renderHook(() => hint.useTerminalHint());

    expect(first.result.current).toBe(false);
    first.unmount();
    expect(localStorage.getItem(hint.HINT_KEY)).not.toBeNull();

    hint = await load(); // nova visita

    const second = renderHook(() => hint.useTerminalHint());

    expect(second.result.current).toBe(true);
    second.unmount();
  });

  it('a dica continua visível depois da gravação na mesma visita', async () => {
    const hint = await load();
    const { result, rerender } = renderHook(() => hint.useTerminalHint());

    expect(result.current).toBe(false);
    expect(localStorage.getItem(hint.HINT_KEY)).not.toBeNull(); // o efeito já gravou
    rerender();
    rerender();
    expect(result.current).toBe(false);
  });

  it('a 404 não grava a marca', async () => {
    const hint = await load();
    const { result, unmount } = renderHook(() => hint.useTerminalHint(false));

    expect(result.current).toBe(false);
    unmount();
    expect(localStorage.getItem(hint.HINT_KEY)).toBeNull();
  });

  it('com localStorage que lança erro mostra em toda visita e não lança', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });

    for (let visit = 0; visit < 2; visit += 1) {
      const hint = await load();

      expect(hint.readHintSeen()).toBe(false);
      expect(() => hint.markHintSeen()).not.toThrow();

      const { result, unmount } = renderHook(() => hint.useTerminalHint());

      expect(result.current).toBe(false);
      unmount();
    }
  });

  it('sem localStorage (indefinido ou acesso que lança) a dica vale como não vista', async () => {
    const hint = await load();

    vi.stubGlobal('localStorage', undefined);
    expect(hint.readHintSeen()).toBe(false);
    expect(() => hint.markHintSeen()).not.toThrow();
    vi.unstubAllGlobals();

    const getter = vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(hint.readHintSeen()).toBe(false);
    expect(() => hint.markHintSeen()).not.toThrow();
    getter.mockRestore();
  });

  it('no servidor o snapshot é "não vista", mesmo com a marca gravada', async () => {
    const hint = await load();

    localStorage.setItem(hint.HINT_KEY, '1');

    function Probe() {
      return createElement('span', null, String(hint.useTerminalHint(false)));
    }

    expect(renderToString(createElement(Probe))).toContain('false');
  });

  it('nada mais do terminal usa armazenamento (varredura)', () => {
    const files = [
      'commands.next.ts',
      'match.ts',
      'sources.ts',
      'useTerminal.next.ts',
      'blocks.ts',
    ];

    for (const file of files) {
      const source = readFileSync(join(process.cwd(), 'src/terminal', file), 'utf8');

      expect(source, file).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
    }
  });
});

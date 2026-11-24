import { useEffect, useSyncExternalStore } from 'react';

// Dica de primeira visita do /terminal (TD-012, FR-013, G-10). Ordem: ler, mostrar, gravar.
// Único uso de armazenamento do terminal. Só o chunk do terminal importa este módulo
// (fora do `index`). Todo acesso a `localStorage` fica em try/catch: ele pode lançar
// (armazenamento bloqueado) ou vir vazio; nesses casos a dica vale como "não vista".

export const HINT_KEY = 'portfolio-terminal-hint';

export function readHintSeen(): boolean {
  try {
    return globalThis.localStorage?.getItem(HINT_KEY) != null;
  } catch {
    return false;
  }
}

export function markHintSeen(): void {
  try {
    globalThis.localStorage?.setItem(HINT_KEY, '1');
  } catch {
    // armazenamento bloqueado: a dica volta a cada visita, sem erro (Q-003)
  }
}

// Leitura tirada uma vez e guardada: gravar a marca depois NÃO altera o que a visita atual
// enxerga, então a dica não some na própria primeira visita (G-10). O store nunca notifica.
let snapshot: boolean | null = null;

function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): boolean {
  snapshot ??= readHintSeen();

  return snapshot;
}

// Servidor e hidratação: "não vista", então o HTML estático traz a dica.
function getServerSnapshot(): boolean {
  return false;
}

// Devolve `true` quando a dica já foi vista em visita anterior (esconder).
// `markOnOpen` é falso na 404, que não grava a marca (G-10).
export function useTerminalHint(markOnOpen = true): boolean {
  const seen = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (markOnOpen) markHintSeen();
  }, [markOnOpen]);

  return seen;
}

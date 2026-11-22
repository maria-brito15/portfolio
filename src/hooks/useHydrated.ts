import { useSyncExternalStore } from 'react';

// `false` no servidor e no primeiro render de hidratação (igual ao HTML pré-renderizado, sem aviso de
// divergência); `true` logo depois, só no cliente. Base do `data-ready` da spec 007 (TD-002, TD-007):
// o que só vale com JavaScript ligado (recorte, botão, formulário) espera este sinal, e não a classe
// `js` do `<html>`, que existe antes de o pacote carregar.
const subscribe = () => () => undefined;

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

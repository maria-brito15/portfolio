// Seção escolhida no índice do caso (spec 006, T4.5, TD-007, decisão 7 da Duda): o `id` que está no
// hash da URL. Lê `location.hash` ao montar e a cada `hashchange`; sem `IntersectionObserver` nem
// rastreio de rolagem (o requisito é destacar ao ESCOLHER uma seção, não acompanhar a leitura).
// No servidor e na hidratação o valor é vazio (nada destacado); sem JavaScript as âncoras seguem
// funcionando pela navegação nativa e só o destaque some (FR-009). O valor é só comparado, por
// igualdade de texto, com os `id` do conteúdo: nunca injetado.
import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);

  return () => window.removeEventListener('hashchange', onChange);
}

function snapshot(): string {
  const raw = window.location.hash.slice(1);

  try {
    return decodeURIComponent(raw);
  } catch {
    // hash malformado (ex.: "#%"): usa o texto como está; não casa com nenhum id
    return raw;
  }
}

export function useCurrentSection(): string {
  return useSyncExternalStore(subscribe, snapshot, () => '');
}

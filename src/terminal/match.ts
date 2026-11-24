// Casamento de comandos (009, TD-004, TD-006): tolerância a caixa e acento,
// candidatos do Tab, "quis dizer" e prefixo comum. Puro, sem DOM, sem conteúdo.
import { fold } from '../data/routes';
import type { Lang } from '../types';
import { levenshtein } from '../utils/suggest';
import { COMMAND_IDS, COMMAND_NAMES, type CommandId } from './blocks';

export { fold };

// Nomes que começam com o texto digitado: idioma da rota primeiro, depois o outro.
// Campo vazio não casa nada (o Tab segue o foco).
export function candidates(prefix: string, lang: Lang): string[] {
  const query = fold(prefix).trim();

  if (!query) return [];

  const other: Lang = lang === 'pt' ? 'en' : 'pt';
  const found: string[] = [];

  for (const l of [lang, other]) {
    for (const id of COMMAND_IDS) {
      const name = COMMAND_NAMES[id][l];

      if (fold(name).startsWith(query) && !found.includes(name)) found.push(name);
    }
  }

  return found;
}

// Comando mais parecido com o texto: distância ≤ 2 e menor que a metade do tamanho
// do texto. Compara com o nome inteiro e com o começo do nome do mesmo tamanho do
// texto (erro de digitação no meio de um prefixo, como "projt"). Sem empate de
// distância vale a ordem dos comandos. Sem parecido, devolve `null`.
export function closest(text: string): CommandId | null {
  const query = fold(text).trim();

  if (!query) return null;

  let best: { id: CommandId; distance: number } | null = null;

  for (const id of COMMAND_IDS) {
    for (const name of Object.values(COMMAND_NAMES[id])) {
      const n = fold(name);
      const distance = Math.min(
        levenshtein(query, n),
        levenshtein(query, n.slice(0, query.length)),
      );

      if (distance <= 2 && distance * 2 < query.length && (!best || distance < best.distance)) {
        best = { id, distance };
      }
    }
  }

  return best ? best.id : null;
}

// Maior prefixo comum (sem caixa nem acento na comparação, com o texto da primeira).
export function commonPrefix(words: string[]): string {
  if (!words.length) return '';

  const [first, ...rest] = words;
  let size = first.length;

  for (const word of rest) {
    let i = 0;

    while (i < size && i < word.length && fold(first[i]) === fold(word[i])) i++;
    size = i;
  }

  return first.slice(0, size);
}

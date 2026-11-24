// Marcador de exemplo em item de filme ou livro (008, FR-011, TD-005). Substitui o antigo guarda de
// modo `mock`: a regra é do dado e vale igual em preview, produção e `verify`.
//
// `TODO` só em maiúsculas, como em `placeholder.ts` (003): "Todo mundo" é título e frase comuns, e a
// tarefa T1.1 exige que não dispare. `TBD`, `FIXME`, `XXX` e `placeholder` valem em qualquer caixa,
// como palavra inteira ("exemplo" sozinho nunca é marcador).
const BRACKETS = /\[[^\]]+\]/;
const WORDS: readonly RegExp[] = [
  /\bTODO\b/,
  /\bTBD\b/i,
  /\bFIXME\b/i,
  /\bXXX\b/i,
  /\bplaceholder\b/i,
];
const LOREM = /lorem ipsum/i;

export interface MarkerOptions {
  /** Só para `titulo` de um `slug` em `colchetesPermitidos` (ex.: o filme "[REC]"). */
  allowBrackets?: boolean;
}

/** Motivo (PT) de um texto que parece exemplo ou pendência, ou `null`. */
export function markerProblem(text: string, options: MarkerOptions = {}): string | null {
  const reason = (what: string) => `texto de exemplo (${what}) não pode ser publicado`;

  if (!options.allowBrackets && BRACKETS.test(text)) return reason('"[...]"');
  if (LOREM.test(text)) return reason('"lorem ipsum"');

  for (const re of WORDS) {
    const found = re.exec(text);

    if (found) return reason(`"${found[0]}"`);
  }

  return null;
}

export interface ItemMarkerProblem {
  /** Caminho dentro do item, sem o prefixo `itens[i]`. */
  path: (string | number)[];
  reason: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Textos do item que a regra confere: tudo que o leitor vê ou que registra a autoria de uma foto. */
function textsOf(item: Record<string, unknown>): { path: (string | number)[]; text: string }[] {
  const found: { path: (string | number)[]; text: string }[] = [];
  const take = (path: (string | number)[], value: unknown) => {
    if (typeof value === 'string') found.push({ path, text: value });
  };

  take(['titulo'], item.titulo);

  if (Array.isArray(item.autores)) item.autores.forEach((a, i) => take(['autores', i], a));

  if (isRecord(item.resenha)) {
    take(['resenha', 'pt'], item.resenha.pt);
    take(['resenha', 'en'], item.resenha.en);
  }

  if (isRecord(item.foto)) {
    const { imagem, autoria } = item.foto;

    if (isRecord(imagem) && isRecord(imagem.alt)) {
      take(['foto', 'imagem', 'alt', 'pt'], imagem.alt.pt);
      take(['foto', 'imagem', 'alt', 'en'], imagem.alt.en);
    }

    if (isRecord(autoria)) {
      for (const key of ['origem', 'licenca', 'atribuicao']) {
        take(['foto', 'autoria', key], autoria[key]);
      }
    }
  }

  return found;
}

/** Problemas de marcador de um item. `allowBrackets` só afrouxa o `titulo`. */
export function itemMarkerProblems(item: unknown, allowBrackets: boolean): ItemMarkerProblem[] {
  if (!isRecord(item)) return [];

  const problems: ItemMarkerProblem[] = [];

  for (const { path, text } of textsOf(item)) {
    const reason = markerProblem(text, { allowBrackets: allowBrackets && path[0] === 'titulo' });

    if (reason) problems.push({ path, reason });
  }

  return problems;
}

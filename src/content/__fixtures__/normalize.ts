// Normalização única do teste de equivalência do estudo de caso (spec 006, TD-006, design §9.1).
// A mesma função serve ao dourado (congelado a partir do código antigo) e à página nova (T5.1):
// o texto é comparado depois de normalizado, nunca a marcação.
//
// Regras: espaços colapsados; `<br>` e fronteira de bloco viram um espaço; NFC; aspas e demais
// caracteres Unicode ficam como estão (o espaço sem quebra, por exemplo, NÃO é colapsado).

/** Espaço "de marcação": só estes colapsam. `\s` pegaria também U+00A0, que é conteúdo. */
const COLLAPSE = /[ \t\n\r\f\v]+/g;

// Elementos de bloco: o texto de um nunca gruda no do vizinho.
const BLOCK = new Set([
  'address',
  'aside',
  'article',
  'blockquote',
  'caption',
  'dd',
  'div',
  'dl',
  'dt',
  'h1',
  'h2',
  'h3',
  'h4',
  'li',
  'nav',
  'ol',
  'p',
  'section',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'ul',
]);

/** Texto de um nó: `<br>` e fronteira de bloco viram espaço; o resto é o texto como está. */
function rawText(node: Node): string {
  if (node.nodeType === 3) return node.nodeValue ?? '';
  if (node.nodeType !== 1) return '';

  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  if (tag === 'br') return ' ';

  const inner = Array.from(el.childNodes).map(rawText).join('');

  return BLOCK.has(tag) ? ` ${inner} ` : inner;
}

/** Colapsa espaços, tira as pontas e aplica NFC. Não mexe em aspas nem em outros caracteres. */
export function normalizeText(text: string): string {
  return text.replace(COLLAPSE, ' ').trim().normalize('NFC');
}

/** Texto normalizado de um elemento. */
export function textOf(el: Element): string {
  return normalizeText(rawText(el));
}

// Etiquetas de elemento que entram no dourado (design §9.1 passo 2) e, além delas, as que carregam
// texto de interface ou de bloco e que a lista da spec não nomeia: `a` (índice e botões), `span`
// (selo e rótulos) e os blocos de classe (`callout`, `tech`, `tocLabel`), que têm texto próprio
// fora de um `<p>`. Sem elas o dourado perderia o selo, o índice, os botões e o texto dos destaques.
const TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'p',
  'li',
  'th',
  'td',
  'dt',
  'dd',
  'code',
  'strong',
  'em',
  'a',
  'span',
]);

// Classe do bloco (código antigo e página nova usam as mesmas) -> etiqueta da linha.
const BLOCK_CLASS: ReadonlyArray<readonly [string, string]> = [
  ['case-callout', 'callout'],
  ['case-tech', 'tech'],
  ['case-toc-label', 'tocLabel'],
];

// Contêineres cujo texto o código antigo escrevia direto, sem `<p>`; a página nova põe um `<p>` por
// parágrafo de `Flow` dentro deles (TD-004). O `p` filho de um deles não gera linha própria: o texto
// do contêiner (a linha `li`, `td`, `dd`, `callout` ou `tech`) já o contém. No código antigo nenhum
// `p` está dentro de um deles, então o dourado não muda com esta regra.
const FLOW_HOSTS = new Set(['li', 'td', 'th', 'dd']);

function isFlowParagraph(el: Element): boolean {
  const parent = el.parentElement;

  return (
    el.tagName.toLowerCase() === 'p' &&
    parent !== null &&
    (FLOW_HOSTS.has(parent.tagName.toLowerCase()) ||
      parent.classList.contains('case-callout') ||
      parent.classList.contains('case-tech'))
  );
}

function labelOf(el: Element): string | null {
  if (isFlowParagraph(el)) return null;

  for (const [cls, label] of BLOCK_CLASS) if (el.classList.contains(cls)) return label;

  const tag = el.tagName.toLowerCase();

  // Diferença declarada (design §9.1 passo 4): o termo (ou a decisão) de uma tabela era um `td` e
  // agora é `th scope="row"`, para o leitor de tela associar a linha. A linha vale como "célula de termo".
  if (tag === 'th' && el.getAttribute('scope') === 'row') return 'td';

  return TAGS.has(tag) ? tag : null;
}

/**
 * Linhas `etiqueta: texto` do elemento, em ordem de documento (o pai antes dos filhos). Elemento
 * sem texto não gera linha. É a única função de extração da spec: o dourado e a página nova a usam.
 */
export function extractLines(root: Element): string[] {
  const lines: string[] = [];

  const visit = (el: Element) => {
    const label = labelOf(el);

    if (label) {
      const text = textOf(el);

      if (text !== '') lines.push(`${label}: ${text}`);
    }

    for (const child of Array.from(el.children)) visit(child);
  };

  visit(root);

  return lines;
}

/** Contagem de elementos por seletor (usada para conferir o dourado contra o código). */
export function countTags(root: Element, selector: string): number {
  return root.querySelectorAll(selector).length;
}

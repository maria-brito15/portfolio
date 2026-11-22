// @vitest-environment jsdom
// T1.1 (spec 006): a normalização única do teste de equivalência.
import { extractLines, normalizeText, textOf } from './normalize';

function root(html: string): Element {
  return new DOMParser()
    .parseFromString(`<!doctype html><body><div id="r">${html}</div></body>`, 'text/html')
    .getElementById('r')!;
}

describe('normalize (spec 006, T1.1)', () => {
  it('colapsa espaços e tira as pontas', () => {
    expect(normalizeText('  a \n\t b   c  ')).toBe('a b c');
  });

  it('<br> e fronteira de bloco viram um espaço', () => {
    expect(textOf(root('<p>um<br>dois<br /><br>tres</p>'))).toBe('um dois tres');
    expect(textOf(root('<ul><li>a</li><li>b</li></ul>'))).toBe('a b');
    // inline não ganha espaço: "ab", não "a b"
    expect(textOf(root('<p>a<strong>b</strong></p>'))).toBe('ab');
  });

  it('NFC: "e" + acento combinante vira o caractere composto', () => {
    expect(normalizeText('Fila: é')).toBe('Fila: é');
  });

  it('não altera aspas, travessão nem o espaço sem quebra', () => {
    const text = '“aspas” \'simples\' "retas" — a b';

    expect(normalizeText(text)).toBe(text);
  });

  it('extrai linhas `etiqueta: texto` em ordem de documento, com blocos por classe', () => {
    const lines = extractLines(
      root(
        '<h2>T</h2><p>um <strong><em>x*</em></strong> <code>c</code></p><div class="case-callout">alerta</div>' +
          '<div class="case-tech"><span>Em termos técnicos</span><br> corpo</div><p> </p>',
      ),
    );

    expect(lines).toEqual([
      'h2: T',
      'p: um x* c',
      'strong: x*',
      'em: x*',
      'code: c',
      'callout: alerta',
      'tech: Em termos técnicos corpo',
      'span: Em termos técnicos',
    ]);
  });
});

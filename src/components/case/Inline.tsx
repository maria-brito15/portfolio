// Marcação dentro do texto do caso (spec 006, T4.2, TD-002): string, `code`, `strong` e `em`, cada
// um por elemento React. Nada é interpretado: nenhum caractere é especial (`*` e `<` são texto) e
// não há `dangerouslySetInnerHTML` (NFR-002). Desenho único para PT e EN.
import type { Inline as InlineData, Rich } from '../../content/schema/case';

type InlineProps = { value: InlineData | InlineData[] };

/** Renderiza um trecho, ou uma lista de trechos, como filhos de um elemento. */
export function Inline({ value }: InlineProps) {
  if (typeof value === 'string') return <>{value}</>;

  if (Array.isArray(value)) {
    return (
      <>
        {value.map((item, index) => (
          <Inline key={index} value={item} />
        ))}
      </>
    );
  }

  if ('code' in value) return <code>{value.code}</code>;
  if ('strong' in value) {
    return (
      <strong>
        <Inline value={value.strong} />
      </strong>
    );
  }

  return (
    <em>
      <Inline value={value.em} />
    </em>
  );
}

/** Um parágrafo (`Rich`) como `<p>`. */
export function RichParagraph({ rich }: { rich: Rich }) {
  return (
    <p>
      <Inline value={rich} />
    </p>
  );
}

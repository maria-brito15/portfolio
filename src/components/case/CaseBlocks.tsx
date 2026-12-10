// Blocos do estudo de caso (spec 006, T4.2, TD-004): só sabem desenhar blocos, sem ramo por idioma.
// O idioma só escolhe a folha (`pt` ou `en`) de cada texto; o desenho é o mesmo. Cada parágrafo de
// um `Flow` vira um `<p>` (o `<br>` do código antigo virou separação de parágrafo), e o callout é um
// `div role="note"`, que não cria landmark (um `<aside>` criaria).
import type { CaseBlock, Flow } from '../../content/schema/case';
import { caseText } from '../../i18n/caseText';
import type { Lang } from '../../types';
import { ScrollTable } from './DecisionsTable';
import { Inline, RichParagraph } from './Inline';

/** Os parágrafos de um `Flow`, cada um num `<p>`. */
export function Paragraphs({ flow }: { flow: Flow }) {
  return (
    <>
      {flow.map((rich, index) => (
        <RichParagraph key={index} rich={rich} />
      ))}
    </>
  );
}

interface BlockProps {
  block: CaseBlock;
  lang: Lang;
  /** Título da seção: é o nome da tabela de termos (legenda oculta e região rolável). */
  title: string;
}

export function CaseBlockView({ block, lang, title }: BlockProps) {
  switch (block.kind) {
    case 'p':
      return <RichParagraph rich={block.text[lang]} />;
    case 'h3':
      return <h3>{block.text[lang]}</h3>;
    case 'list':
      return (
        <ul>
          {block.items.map((item, index) => (
            <li key={index}>
              <Paragraphs flow={item[lang]} />
            </li>
          ))}
        </ul>
      );
    case 'callout':
      return (
        <div className="case-callout" role="note">
          <Paragraphs flow={block.text[lang]} />
        </div>
      );
    case 'tech':
      return (
        <div className="case-tech">
          <span className="case-tech-label">{caseText[lang].tech}</span>
          <Paragraphs flow={block.text[lang]} />
        </div>
      );
    case 'example':
      return (
        <div className="case-example">
          <span className="case-example-label">{block.label[lang]}</span>
          <Paragraphs flow={block.text[lang]} />
        </div>
      );
    case 'terms':
      // Termo como `th scope="row"` (no código antigo era `td`; o texto é o mesmo, a associação de
      // cabeçalhos é nova e atende NFR-003).
      return (
        <ScrollTable
          caption={title}
          lang={lang}
          head={
            <>
              <th scope="col">{block.headers[0][lang]}</th>
              <th scope="col">{block.headers[1][lang]}</th>
            </>
          }
        >
          {block.rows.map((row, index) => (
            <tr key={index}>
              <th scope="row">
                <Inline value={row.term[lang]} />
              </th>
              <td>
                <Paragraphs flow={row.text[lang]} />
              </td>
            </tr>
          ))}
        </ScrollTable>
      );
  }
}

/** Os blocos de uma seção, na ordem do dado. */
export function CaseBlocks({
  blocks,
  lang,
  title,
}: {
  blocks: CaseBlock[];
  lang: Lang;
  title: string;
}) {
  return (
    <>
      {blocks.map((block, index) => (
        <CaseBlockView key={index} block={block} lang={lang} title={title} />
      ))}
    </>
  );
}

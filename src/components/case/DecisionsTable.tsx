// Tabelas do estudo de caso (spec 006, T4.3, TD-012, decisão 9 da Duda): `<table>` real, com
// `<caption>` visualmente oculto (o nome da tabela), `th scope="col"` no cabeçalho e
// `th scope="row"` na primeira coluna (o termo ou a decisão). Em tela estreita a tabela rola DENTRO
// de uma região focável com nome (`role="region"`, `tabindex="0"`, `aria-label` "<título> (tabela)"): é
// a exigência do axe `scrollable-region-focusable`; a página não rola na horizontal. O nome da região
// não pode ser igual ao da seção que a contém (axe `landmark-unique`), por isso o sufixo.
import type { ReactNode } from 'react';
import type { CaseDecision } from '../../content/schema/case';
import { caseText } from '../../i18n/caseText';
import type { Lang } from '../../types';

interface ScrollTableProps {
  /** Nome da tabela (legenda oculta e nome da região): o título da seção. */
  caption: string;
  head: ReactNode;
  children: ReactNode;
  lang: Lang;
}

export function ScrollTable({ caption, head, children, lang }: ScrollTableProps) {
  return (
    <div
      className="case-table-wrap"
      role="region"
      tabIndex={0}
      aria-label={`${caption} (${caseText[lang].table})`}
    >
      <table className="case-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

interface DecisionsTableProps {
  decisions: CaseDecision[];
  /** Título da seção de decisões. */
  caption: string;
  lang: Lang;
}

/** Decisão, ganho e custo aceito, um por linha; os três sempre visíveis (FR-002). */
export function DecisionsTable({ decisions, caption, lang }: DecisionsTableProps) {
  const head = caseText[lang].decisions;

  return (
    <ScrollTable
      caption={caption}
      lang={lang}
      head={
        <>
          <th scope="col">{head.decision}</th>
          <th scope="col">{head.gain}</th>
          <th scope="col">{head.cost}</th>
        </>
      }
    >
      {decisions.map((row, index) => (
        <tr key={index}>
          <th scope="row">{row.decision[lang]}</th>
          <td>{row.gain[lang]}</td>
          <td>{row.cost[lang]}</td>
        </tr>
      ))}
    </ScrollTable>
  );
}

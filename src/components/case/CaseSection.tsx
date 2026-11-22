// Uma seção do caso (spec 006, T4.4): `section aria-labelledby` com o `h2` (o `id` é a âncora do
// idioma, e o CSS dá `scroll-margin-top` pela altura do cabeçalho). A seção com papel `decisions`
// termina com a tabela de decisões, no lugar em que estava no código antigo.
import type { CaseDecision, CaseSection as CaseSectionData } from '../../content/schema/case';
import type { Lang } from '../../types';
import { CaseBlocks } from './CaseBlocks';
import { DecisionsTable } from './DecisionsTable';

export function CaseSection({
  section,
  decisions,
  lang,
}: {
  section: CaseSectionData;
  decisions: CaseDecision[];
  lang: Lang;
}) {
  const id = section.id[lang];
  const title = section.title[lang];

  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <CaseBlocks blocks={section.blocks} lang={lang} title={title} />
      {section.role === 'decisions' && (
        <DecisionsTable decisions={decisions} caption={title} lang={lang} />
      )}
    </section>
  );
}

// Índice do estudo de caso (spec 006, T4.4, FR-004): `nav` com uma lista ordenada de âncoras, uma por
// seção, montada a partir das seções (por isso nunca aponta para seção que não existe). O rótulo é o
// `tocLabel`, que é diferente do título da seção (FR-007: o texto atual do índice fica como está).
import type { CaseSection } from '../../content/schema/case';
import { useCurrentSection } from '../../hooks/useCurrentSection';
import { caseText } from '../../i18n/caseText';
import type { Lang } from '../../types';

export function CaseIndex({ sections, lang }: { sections: CaseSection[]; lang: Lang }) {
  // A seção escolhida leva `aria-current="location"`; o CSS dá sublinhado e peso, além da cor.
  const current = useCurrentSection();

  return (
    <nav className="case-toc" aria-labelledby="case-index-title">
      <div className="case-toc-label" id="case-index-title">
        {caseText[lang].index}
      </div>
      <ol>
        {sections.map((section) => (
          <li key={section.id[lang]}>
            <a
              href={`#${section.id[lang]}`}
              aria-current={current === section.id[lang] ? 'location' : undefined}
            >
              {section.tocLabel[lang]}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

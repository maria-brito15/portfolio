// "Escopo deste material" (spec 006, T4.4, FR-003, US-001): o que o caso cobre e o que não cobre,
// logo depois do cabeçalho. O título é um `h2` (como no código antigo, `id="scope-title"`), e o
// escopo é uma lista de definição (`dl`).
import type { ContentCase } from '../../content/schema/case';
import { caseText } from '../../i18n/caseText';
import type { Lang } from '../../types';
import { Inline } from './Inline';

export function CaseScope({ data, lang }: { data: ContentCase; lang: Lang }) {
  return (
    <aside className="case-scope" aria-labelledby="scope-title">
      <h2 id="scope-title">{caseText[lang].scope}</h2>
      <dl>
        {data.scope.map((item, index) => (
          <div key={index} className="case-scope-item">
            <dt>{item.label[lang]}</dt>
            <dd>
              <Inline value={item.text[lang]} />
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

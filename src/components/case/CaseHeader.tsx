// Cabeçalho do estudo de caso (spec 006, T4.4): selo, `h1` e resumo. Todo texto vem do dado.
import type { ContentCase } from '../../content/schema/case';
import type { Lang } from '../../types';
import { Inline } from './Inline';

export function CaseHeader({ data, lang }: { data: ContentCase; lang: Lang }) {
  return (
    <header className="case-header">
      <div className="case-meta">
        <span className="proj-bdg case">{data.badge[lang]}</span>
      </div>
      <h1 className="case-title">{data.title[lang]}</h1>
      <p className="case-sub">
        <Inline value={data.summary[lang]} />
      </p>
    </header>
  );
}

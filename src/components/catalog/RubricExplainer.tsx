import { formatCriterion, type ProjectScore } from '../../catalog/score';
import type { ContentRubric } from '../../content/schema/rubric';
import type { ui } from '../../i18n/ui';
import type { Lang } from '../../types';
import Stars from './Stars';

// Critérios e regra da nota (spec 005, FR-008, US-003). Os critérios, as definições e a regra vêm
// do conteúdo (`rubric.content.ts`): este componente não tem texto de critério. A regra traz `{n}`,
// preenchido com a quantidade de critérios do dado. Duas formas:
//  - catálogo: a lista dos critérios (com a definição, se existir) e a regra;
//  - projeto: cada critério com a nota (barra decorativa, o número está no texto), "ainda não
//    avaliado" para os que faltam, a nota final com estrelas e a regra.
type CatalogText = (typeof ui)['pt']['catalog'];

interface BaseProps {
  rubric: ContentRubric;
  lang: Lang;
  text: CatalogText;
  /** Prefixo dos ids de título (a página pode ter mais de um explicador). */
  idPrefix?: string;
}

export interface ProjectRating {
  scores: Readonly<Partial<Record<string, number>>> | undefined;
  score: ProjectScore;
}

type RubricExplainerProps = BaseProps & { project?: ProjectRating };

/** A regra no idioma, com o número de critérios do dado no lugar de `{n}`. */
export function ruleText(rubric: ContentRubric, lang: Lang): string {
  return rubric.rule[lang].replaceAll('{n}', String(rubric.criteria.length));
}

export default function RubricExplainer({
  rubric,
  lang,
  text,
  idPrefix = 'rubrica',
  project,
}: RubricExplainerProps) {
  const titleId = `${idPrefix}-titulo`;
  const labels = { unrated: text.unrated, partial: text.partial, rated: text.rated };

  if (!project) {
    return (
      <section className="rubric" aria-labelledby={titleId}>
        <h2 id={titleId} className="rubric__title">
          {text.rubricTitle}
        </h2>
        <p className="rubric__rule">{ruleText(rubric, lang)}</p>
        <dl className="rubric__list">
          {rubric.criteria.map((criterion) => (
            <div key={criterion.id} className="rubric__item">
              <dt>{criterion.label[lang]}</dt>
              {criterion.description && <dd>{criterion.description[lang]}</dd>}
            </div>
          ))}
        </dl>
      </section>
    );
  }

  return (
    <section className="rubric rubric--project" aria-labelledby={titleId}>
      <h2 id={titleId} className="rubric__title">
        {text.ratingTitle}
      </h2>
      <div className="rubric__total">
        <Stars score={project.score} lang={lang} labels={labels} />
        {project.score.state === 'complete' && (
          <span className="rubric__average">{text.ratingAverage(rubric.criteria.length)}</span>
        )}
      </div>
      <ul className="rubric__list">
        {rubric.criteria.map((criterion) => {
          const value = project.scores?.[criterion.id];

          return (
            <li key={criterion.id} className="rubric__item">
              <span className="rubric__label">{criterion.label[lang]}</span>
              {value === undefined ? (
                <span className="rubric__value rubric__value--empty">{text.notRatedYet}</span>
              ) : (
                <>
                  <span className="rubric__bar" aria-hidden="true">
                    <span className="rubric__fill" style={{ width: `${value * 20}%` }} />
                  </span>
                  <span className="rubric__value">{formatCriterion(value, lang)}</span>
                </>
              )}
              {criterion.description && (
                <span className="rubric__description">{criterion.description[lang]}</span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="rubric__rule">{ruleText(rubric, lang)}</p>
    </section>
  );
}

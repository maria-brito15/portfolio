import { approval, formatScore } from '../../catalog/score';
import type { ContentRubric } from '../../content/schema/rubric';
import type { CatalogText } from '../../i18n/catalogText';
import type { Lang } from '../../types';
import type { ProjectRating } from './RubricExplainer';
import Stars from './Stars';

// Painel de nota do projeto (spec 014, FR-001): três leituras da MESMA nota, todas calculadas do
// dado (`scores` e a rubrica): número sobre 5, estrelas e aprovação (critérios com nota 3 ou mais).
// Sem nota completa, diz "sem nota" e quantos critérios faltam; nunca mostra 0 nem inventa número.
interface ScorePanelProps {
  rubric: ContentRubric;
  rating: ProjectRating;
  lang: Lang;
  text: CatalogText;
}

export default function ScorePanel({ rubric, rating, lang, text }: ScorePanelProps) {
  const labels = { unrated: text.unrated, partial: text.partial, rated: text.rated };
  const { score } = rating;
  const pass = approval(rating.scores, rubric.criteria);
  const complete = score.state === 'complete' && score.centis !== undefined;

  return (
    <aside className="score-panel" aria-label={text.scoreTitle} data-state={score.state}>
      <div className="score-panel__cell">
        <span className="score-panel__label">{text.scoreTitle}</span>
        {complete ? (
          <span className="score-panel__number">
            {formatScore(score.centis!, lang)}
            <span className="score-panel__unit"> {text.outOf}</span>
          </span>
        ) : (
          <span className="score-panel__number score-panel__number--empty">{text.unrated}</span>
        )}
        <Stars score={score} lang={lang} labels={labels} />
      </div>
      <div className="score-panel__cell">
        <span className="score-panel__label">{text.approvalLabel}</span>
        {pass ? (
          <>
            <span className="score-panel__number">{pass.percent}%</span>
            <span className="score-panel__meter" aria-hidden="true">
              <span className="score-panel__fill" style={{ width: `${pass.percent}%` }} />
            </span>
            <span className="score-panel__note">
              {text.approvalText(pass.approved, pass.total)}
            </span>
          </>
        ) : (
          <>
            <span className="score-panel__number score-panel__number--empty">—</span>
            <span className="score-panel__note">{text.missing(score.total - score.rated)}</span>
          </>
        )}
      </div>
    </aside>
  );
}

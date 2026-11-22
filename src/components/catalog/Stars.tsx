import { formatScore, type ProjectScore } from '../../catalog/score';
import type { Lang } from '../../types';

// Estrelas da nota (spec 005, TD-007, FR-009, FR-010). Cinco posições em SVG (cheia, meia, vazia) a
// partir de três `<symbol>` definidos UMA vez por página (`StarSymbols`). O contêiner é `role="img"`
// com o texto completo, então o leitor de tela lê uma frase só ("nota 4,38 de 5" ou "sem nota").
// Sem nota: cinco contornos, nenhuma estrela cheia e nunca o número 0. O estado nunca depende só da
// cor: a forma (cheia, meia, vazia) e o texto dizem o mesmo.

export interface StarsLabels {
  /** "sem nota" */
  unrated: string;
  /** "n de N critérios avaliados" */
  partial: (rated: number, total: number) => string;
  /** "nota 4,38 de 5" (recebe o número já formatado no idioma) */
  rated: (formatted: string) => string;
}

export const STAR_COUNT = 5;

const STAR_PATH =
  'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z';

/** Os três símbolos, uma vez por página. Fora da vista e fora da árvore de acessibilidade. */
export function StarSymbols() {
  return (
    <svg className="star-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <symbol id="star-full" viewBox="0 0 24 24">
        <path className="star-fill" d={STAR_PATH} />
      </symbol>
      <symbol id="star-empty" viewBox="0 0 24 24">
        <path className="star-line" d={STAR_PATH} />
      </symbol>
      <symbol id="star-half" viewBox="0 0 24 24">
        <clipPath id="star-half-clip">
          <rect x="0" y="0" width="12" height="24" />
        </clipPath>
        <path className="star-line" d={STAR_PATH} />
        <path className="star-fill" d={STAR_PATH} clipPath="url(#star-half-clip)" />
      </symbol>
    </svg>
  );
}

/** Texto que o leitor de tela lê e que aparece ao lado das estrelas. */
export function scoreText(score: ProjectScore, lang: Lang, labels: StarsLabels) {
  if (score.state === 'complete') {
    const number = formatScore(score.centis!, lang);

    return { visible: number, accessible: labels.rated(number) };
  }

  const text =
    score.state === 'partial'
      ? `${labels.unrated} · ${labels.partial(score.rated, score.total)}`
      : labels.unrated;

  return { visible: text, accessible: text };
}

interface StarsProps {
  score: ProjectScore;
  lang: Lang;
  labels: StarsLabels;
}

export default function Stars({ score, lang, labels }: StarsProps) {
  const halves = score.state === 'complete' ? (score.halfStars ?? 0) : 0;
  const { visible, accessible } = scoreText(score, lang, labels);

  return (
    <span className="stars" role="img" aria-label={accessible} data-state={score.state}>
      <span className="stars__row" aria-hidden="true">
        {Array.from({ length: STAR_COUNT }, (_, i) => {
          const symbol = halves >= 2 * (i + 1) ? 'full' : halves === 2 * i + 1 ? 'half' : 'empty';

          return (
            <svg key={i} className="stars__star" width="16" height="16" focusable="false">
              <use href={`#star-${symbol}`} />
            </svg>
          );
        })}
      </span>
      <span className="stars__text">{visible}</span>
    </span>
  );
}

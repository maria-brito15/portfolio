import { useId } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';

// Estrela de 5 pontas numa grade 24x24. Contorno em --control-border e preenchimento em --accent
// (classes em personal.css): nada de glifo de texto, que cairia em fonte do sistema (TD-010).
const STAR = 'M12 2.5l2.94 6.1 6.56.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.56-.9z';

type Fill = 'full' | 'half' | 'empty';

function Star({ fill, clipId }: { fill: Fill; clipId: string }) {
  return (
    <svg className="pe-star" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      {fill === 'half' && (
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="12" height="24" />
          </clipPath>
        </defs>
      )}
      <path className={`pe-star-line${fill === 'full' ? ' pe-star-line--full' : ''}`} d={STAR} />
      {fill !== 'empty' && (
        <path
          className="pe-star-fill"
          d={STAR}
          clipPath={fill === 'half' ? `url(#${clipId})` : undefined}
        />
      )}
    </svg>
  );
}

// Nota de 0,5 a 5 em passos de 0,5 (o schema já garante o passo). Sem nota nada é renderizado: a
// linha mostra só o título (008, FR-006). `role="img"` com o rótulo falado; o número ao lado é
// visível e fica fora da árvore de acessibilidade (o rótulo já o diz).
export default function RatingStars({ rating }: { rating?: number }) {
  const { lang } = useLanguage();
  const p = usePersonalText();
  const baseId = useId();

  if (rating === undefined || !(rating > 0)) return null;

  const text = lang === 'pt' ? String(rating).replace('.', ',') : String(rating);

  return (
    <span className="pe-rating" role="img" aria-label={p.rating.label(text)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          fill={rating >= n ? 'full' : rating >= n - 0.5 ? 'half' : 'empty'}
          clipId={`${baseId}-${n}`}
        />
      ))}
      <span className="pe-rating-value" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

import type { ContentFilm } from '../../content/schema/film';
import { formatDate } from '../../content/dates';
import { useLanguage } from '../../i18n/LanguageContext';
import Cover from './Cover';
import RatingStars from './RatingStars';

// Uma linha da prateleira de filmes (008, FR-004): título, ano, data (`formatDate`), estrelas e a
// resenha inteira (texto, escapado pelo React). Sem nota nada de estrela; sem data nada de data;
// sem resenha só o título. Sem link por item e sem selo de fonte (Q-D3).
export default function FilmRow({ film }: { film: ContentFilm }) {
  const { lang } = useLanguage();
  const when = film.assistidoEm ? formatDate(film.assistidoEm, lang) : '';
  const review = film.resenha?.[lang];

  return (
    <li className="pe-row">
      <div className="pe-row-poster">
        <Cover
          slug={film.slug}
          titulo={film.titulo}
          ano={film.ano}
          tom={film.tom}
          foto={film.foto}
        />
      </div>
      <div className="pe-row-body">
        <p className="pe-row-title">
          {film.titulo}
          <span className="pe-row-year"> ({film.ano})</span>
        </p>
        {(film.nota !== undefined || when !== '') && (
          <p className="pe-row-meta">
            <RatingStars rating={film.nota} />
            {when !== '' && <span>{when}</span>}
          </p>
        )}
        {review && <p className="pe-row-text">{review}</p>}
      </div>
    </li>
  );
}

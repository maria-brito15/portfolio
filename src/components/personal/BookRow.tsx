import type { ContentBook } from '../../content/schema/book';
import { formatDate } from '../../content/dates';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';
import Cover from './Cover';
import RatingStars from './RatingStars';

// Uma linha da prateleira de livros (008, FR-005): título, autores, estado em texto (nunca só cor),
// "lendo desde mmm/aaaa" (`iniciadoEm`), data de término (`lidoEm`, por `formatDate`), estrelas só
// quando há nota e a resenha inteira (texto, escapado pelo React). Sem link por item (Q-D3).
export default function BookRow({ book }: { book: ContentBook }) {
  const { lang } = useLanguage();
  const p = usePersonalText();
  const since =
    book.estado === 'lendo' && book.iniciadoEm
      ? p.shelf.readingSince(formatDate(book.iniciadoEm, lang))
      : '';
  const when = book.lidoEm ? formatDate(book.lidoEm, lang) : '';
  const review = book.resenha?.[lang];

  return (
    <li className="pe-row">
      <div className="pe-row-poster">
        <Cover slug={book.slug} titulo={book.titulo} tom={book.tom} foto={book.foto} />
      </div>
      <div className="pe-row-body">
        <p className="pe-row-title">{book.titulo}</p>
        <p className="pe-row-meta">
          <span>{`${p.books.by} ${book.autores.join(', ')}`}</span>
        </p>
        <p className="pe-row-meta">
          <span>{p.shelf.state[book.estado]}</span>
          {since !== '' && <span>{since}</span>}
          {when !== '' && <span>{when}</span>}
          <RatingStars rating={book.nota} />
        </p>
        {review && <p className="pe-row-text">{review}</p>}
      </div>
    </li>
  );
}

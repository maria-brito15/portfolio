import { usePersonalText } from '../../i18n/usePersonalText';
import { Empty } from './States';

// Prateleira sem itens (FR-010): diz que está vazia e que ainda será preenchida.
export default function EmptyShelf({ kind }: { kind: 'films' | 'books' }) {
  const p = usePersonalText();

  return (
    <Empty>{`${kind === 'films' ? p.films.empty : p.books.empty} ${p.shelf.emptyNote}`}</Empty>
  );
}

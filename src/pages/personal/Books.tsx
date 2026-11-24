import BookRow from '../../components/personal/BookRow';
import EditorialPage from '../../components/personal/EditorialPage';
import EmptyShelf from '../../components/personal/EmptyShelf';
import ShelfFooter from '../../components/personal/ShelfFooter';
import ShelfTotals from '../../components/personal/ShelfTotals';
import YearGroup from '../../components/personal/YearGroup';
import { books } from '../../content/books.content';
import {
  STATES,
  bookCounts,
  groupByYear,
  latestEdit,
  shelfTotals,
} from '../../data/personal/shelf';
import { usePersonalText } from '../../i18n/usePersonalText';

// Prateleira de livros (008, T3.4): lê o conteúdo direto e calcula na renderização, sem estado
// assíncrono (FR-015). Agrupa por ano de `lidoEm`; livro sem data de término (lendo, quero ler)
// cai no grupo "Sem data". As contagens por estado vêm de `bookCounts`.
export default function Books() {
  const p = usePersonalText();
  const dateOf = (book: (typeof books.itens)[number]) => book.lidoEm;
  const groups = groupByYear(books.itens, dateOf);
  const counts = bookCounts(books.itens);

  return (
    <EditorialPage routeId="pessoal-livros" deck={p.books.deck}>
      {books.itens.length === 0 ? (
        <EmptyShelf kind="books" />
      ) : (
        <>
          <ShelfTotals
            totals={shelfTotals(books.itens, dateOf)}
            historicoCompleto={books.historicoCompleto}
            kind="books"
          />
          <ul className="pe-totals">
            {STATES.filter((state) => counts[state] > 0).map((state) => (
              <li key={state}>{`${p.shelf.state[state]}: ${counts[state]}`}</li>
            ))}
          </ul>
          {groups.map((group, index) => (
            <YearGroup
              key={group.ano}
              ano={group.ano}
              count={group.itens.length}
              ordemIndeterminada={group.ordemIndeterminada}
              open={index === 0}
            >
              <ul className="pe-diary">
                {group.itens.map((book) => (
                  <BookRow key={book.slug} book={book} />
                ))}
              </ul>
            </YearGroup>
          ))}
        </>
      )}
      <ShelfFooter
        editadoEm={latestEdit(books.itens)}
        perfil={books.perfil}
        perfilLabel={p.books.profile}
      />
    </EditorialPage>
  );
}

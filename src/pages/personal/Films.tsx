import EditorialPage from '../../components/personal/EditorialPage';
import EmptyShelf from '../../components/personal/EmptyShelf';
import FilmRow from '../../components/personal/FilmRow';
import ShelfFooter from '../../components/personal/ShelfFooter';
import ShelfTotals from '../../components/personal/ShelfTotals';
import YearGroup from '../../components/personal/YearGroup';
import { films } from '../../content/films.content';
import { groupByYear, latestEdit, shelfTotals } from '../../data/personal/shelf';
import { usePersonalText } from '../../i18n/usePersonalText';

// Prateleira de filmes (008, T3.3): lê o conteúdo direto e calcula na renderização, sem estado
// assíncrono, para o HTML pré-renderizado já trazer a lista inteira (FR-015). O ano mais recente
// chega aberto; os outros ficam fechados, com o texto no HTML.
export default function Films() {
  const p = usePersonalText();
  const dateOf = (film: (typeof films.itens)[number]) => film.assistidoEm;
  const groups = groupByYear(films.itens, dateOf);

  return (
    <EditorialPage routeId="pessoal-filmes" deck={p.films.deck}>
      {films.itens.length === 0 ? (
        <EmptyShelf kind="films" />
      ) : (
        <>
          <ShelfTotals
            totals={shelfTotals(films.itens, dateOf)}
            historicoCompleto={films.historicoCompleto}
            kind="films"
          />
          {groups.map((group, index) => (
            <YearGroup
              key={group.ano}
              ano={group.ano}
              count={group.itens.length}
              ordemIndeterminada={group.ordemIndeterminada}
              open={index === 0}
            >
              <ul className="pe-diary">
                {group.itens.map((film) => (
                  <FilmRow key={film.slug} film={film} />
                ))}
              </ul>
            </YearGroup>
          ))}
        </>
      )}
      <ShelfFooter
        editadoEm={latestEdit(films.itens)}
        perfil={films.perfil}
        perfilLabel={p.films.profile}
      />
    </EditorialPage>
  );
}

import EditorialPage from '../../components/personal/EditorialPage';
import HubIndex from '../../components/personal/HubIndex';
import { Empty } from '../../components/personal/States';
import { books } from '../../content/books.content';
import { films } from '../../content/films.content';
import { music } from '../../data/personal/music';
import { theater } from '../../data/personal/theater';
import { usePersonalText } from '../../i18n/usePersonalText';

// Hub do espaço pessoal (008, T3.5): lê o conteúdo e a curadoria direto, sem estado assíncrono.
// Sem nenhuma seção com itens, o índice some e a página diz que as estantes ainda serão preenchidas
// (spec 013, FR-003), em vez de ficar em branco.
export default function PersonalHub() {
  const p = usePersonalText();
  const empty =
    films.itens.length === 0 &&
    books.itens.length === 0 &&
    music.albums.length === 0 &&
    theater.visits.length === 0;

  return (
    <EditorialPage routeId="pessoal" kicker={p.hub.kicker} deck={p.hub.deck}>
      {empty ? (
        <Empty>{p.shelf.emptyNote}</Empty>
      ) : (
        <HubIndex films={films} books={books} albums={music.albums} plays={theater.visits} />
      )}
    </EditorialPage>
  );
}

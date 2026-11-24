import EditorialPage from '../../components/personal/EditorialPage';
import HubIndex from '../../components/personal/HubIndex';
import { books } from '../../content/books.content';
import { films } from '../../content/films.content';
import { music } from '../../data/personal/music';
import { theater } from '../../data/personal/theater';
import { usePersonalText } from '../../i18n/usePersonalText';

// Hub do espaço pessoal (008, T3.5): lê o conteúdo e a curadoria direto, sem estado assíncrono.
export default function PersonalHub() {
  const p = usePersonalText();

  return (
    <EditorialPage routeId="pessoal" kicker={p.hub.kicker} deck={p.hub.deck}>
      <HubIndex films={films} books={books} albums={music.albums} plays={theater.visits} />
    </EditorialPage>
  );
}

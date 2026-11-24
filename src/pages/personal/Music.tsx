import EditorialPage from '../../components/personal/EditorialPage';
import MusicList from '../../components/personal/MusicList';
import MusicProfile from '../../components/personal/MusicProfile';
import { usePersonalText } from '../../i18n/usePersonalText';

export default function Music() {
  const p = usePersonalText();

  return (
    <EditorialPage routeId="pessoal-musica" deck={p.music.deck}>
      <MusicProfile />
      <MusicList hideEmpty />
    </EditorialPage>
  );
}

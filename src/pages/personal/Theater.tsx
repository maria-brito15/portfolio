import EditorialPage from '../../components/personal/EditorialPage';
import TheaterProfile from '../../components/personal/TheaterProfile';
import TheaterTimeline from '../../components/personal/TheaterTimeline';
import { theaterHasContent } from '../../data/personal/theater';
import { usePersonalText } from '../../i18n/usePersonalText';

export default function Theater() {
  const p = usePersonalText();

  return (
    <EditorialPage routeId="pessoal-teatro" deck={p.theater.deck}>
      <TheaterProfile />
      <TheaterTimeline hideEmpty={theaterHasContent()} />
    </EditorialPage>
  );
}

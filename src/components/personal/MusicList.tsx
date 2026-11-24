import { music, type MusicData } from '../../data/personal/music';
import type { Album } from '../../data/personal/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';
import AttributionFooter from './AttributionFooter';
import EditorialSection from './EditorialSection';
import { Empty } from './States';

// `start`: quantos itens vêm antes, para a numeração continuar entre as duas listas.
function AlbumList({ albums, start = 0 }: { albums: Album[]; start?: number }) {
  const { lang } = useLanguage();
  const p = usePersonalText();

  return (
    <ol className="pe-entries">
      {albums.map((album, i) => (
        <li key={album.id}>
          <span className="pe-num" aria-hidden="true">
            {String(start + i + 1).padStart(2, '0')}
          </span>
          <div>
            <p className="pe-entry-title">{album.title}</p>
            <p className="pe-entry-meta">
              <span>
                {album.artist}
                {album.year !== undefined && ` · ${album.year}`}
              </span>
            </p>
            {album.note && (
              <p className="pe-entry-note">
                <span className="pe-kicker">{p.music.note}</span> {album.note[lang]}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

// Música (CL-23): curadoria manual, sem player nem terceiros. "Em rotação" primeiro, depois a
// lista de discos e artistas; cada um com uma nota editorial curta quando a Duda escreveu. Lê
// `data/personal/music.ts` direto (sem rede, sem carregando nem erro).
export default function MusicList({
  data = music,
  hideEmpty = false,
}: {
  data?: MusicData;
  // A página já mostra outras seções (instrumentos…): sem discos, não repete "nenhum registrado".
  hideEmpty?: boolean;
}) {
  const p = usePersonalText();
  const text = p.music;
  const rotation = data.albums.filter((a) => a.inRotation);
  const rest = data.albums.filter((a) => !a.inRotation);

  return (
    <>
      {data.albums.length === 0 ? (
        !hideEmpty && <Empty>{text.empty}</Empty>
      ) : (
        <>
          {rotation.length > 0 && (
            <EditorialSection title={text.rotation}>
              <AlbumList albums={rotation} />
            </EditorialSection>
          )}
          {rest.length > 0 && (
            <EditorialSection title={text.all}>
              <AlbumList albums={rest} start={rotation.length} />
            </EditorialSection>
          )}
        </>
      )}
      <AttributionFooter feed={{ updatedAt: data.updated ?? '', source: 'manual' }} />
    </>
  );
}

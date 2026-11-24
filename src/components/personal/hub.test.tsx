import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Album, TheaterVisit } from '../../data/personal/types';
import type { MusicData } from '../../data/personal/music';
import type { TheaterData } from '../../data/personal/theater';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { RouterProvider } from '../../router';
import { renderApp } from '../../test/helpers';
import CuratedFooter from './CuratedFooter';
import MusicList from './MusicList';
import SectionIndex from './SectionIndex';
import TheaterTimeline from './TheaterTimeline';

const wrapper = ({ children }: { children: ReactNode }) => (
  <RouterProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </RouterProvider>
);

afterEach(() => window.history.replaceState(null, '', '/'));

const mockAlbums: Album[] = [
  {
    id: 'a1',
    title: 'Disco de exemplo 1',
    artist: 'Artista de exemplo',
    year: 2024,
    inRotation: true,
    note: {
      pt: 'Nota editorial curta de exemplo (dado fictício).',
      en: 'Short example editorial note (fictional data).',
    },
  },
  { id: 'a2', title: 'Disco de exemplo 2', artist: 'Banda de exemplo', inRotation: true },
  {
    id: 'a3',
    title: 'Disco de exemplo 3',
    artist: 'Banda de exemplo',
    year: 1998,
    note: {
      pt: 'Outra nota de exemplo (dado fictício).',
      en: 'Another example note (fictional data).',
    },
  },
  { id: 'a4', title: 'Disco de exemplo sem ano nem nota', artist: 'Artista solo de exemplo' },
  {
    id: 'a5',
    title: 'Um título de disco de exemplo extremamente longo para testar a quebra de linha',
    artist: 'Um nome de artista de exemplo também muito longo, com vários integrantes',
    year: 2011,
  },
];

const mockVisits: TheaterVisit[] = [
  {
    id: 'v1',
    title: 'Peça de exemplo 1',
    company: 'Companhia de exemplo',
    venue: 'Teatro de exemplo',
    city: 'Cidade de exemplo',
    date: '2026-10-18',
    note: {
      pt: 'Nota de exemplo sobre a peça (dado fictício).',
      en: 'Example note about the play (fictional data).',
    },
  },
  { id: 'v2', title: 'Peça de exemplo 2', venue: 'Teatro de exemplo', date: '2026-03-02' },
  { id: 'v3', title: 'Peça de exemplo 3', company: 'Companhia de exemplo', date: '2025-11-20' },
  {
    id: 'v4',
    title: 'Peça de exemplo sem data',
    venue: 'Teatro de exemplo',
    city: 'Cidade de exemplo',
  },
  { id: 'v5', title: 'Peça de exemplo sem data, companhia nem local' },
];

const musicWith = (albums: Album[], updated: string | null = null): MusicData => ({
  updated,
  instruments: [],
  practice: [],
  artists: [],
  songs: [],
  albums,
});

const theaterWith = (visits: TheaterVisit[], updated: string | null = null): TheaterData => ({
  updated,
  visits,
  experiences: [],
  favorites: [],
  observations: [],
  references: [],
});

describe('MusicList (CL-23)', () => {
  it('"Em rotação" primeiro e, depois, discos e artistas; sem repetir', () => {
    render(<MusicList data={musicWith(mockAlbums)} />, { wrapper });

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Em rotação',
      'Discos e artistas',
    ]);

    const [rotation, rest] = screen.getAllByRole('list');

    expect(rotation.querySelectorAll('li')).toHaveLength(2);
    expect(rest.querySelectorAll('li')).toHaveLength(3);
  });

  it('a numeração continua da primeira lista para a segunda', () => {
    const { container } = render(<MusicList data={musicWith(mockAlbums)} />, { wrapper });
    const numbers = [...container.querySelectorAll('.pe-num')].map((n) => n.textContent);

    expect(numbers).toEqual(['01', '02', '03', '04', '05']);
  });

  it('artista com ano, sem ano, e nota editorial só quando existe', () => {
    render(<MusicList data={musicWith(mockAlbums)} />, { wrapper });

    expect(screen.getByText('Artista de exemplo · 2024')).toBeInTheDocument();
    expect(screen.getByText('Artista solo de exemplo')).toBeInTheDocument();
    expect(screen.getAllByText('NOTA')).toHaveLength(2);
    expect(screen.getByText(/Nota editorial curta de exemplo/)).toBeInTheDocument();
  });

  it('título e artista muito longos aparecem inteiros', () => {
    render(<MusicList data={musicWith(mockAlbums)} />, { wrapper });

    expect(screen.getByText(/extremamente longo/)).toBeInTheDocument();
    expect(screen.getByText(/também muito longo/)).toBeInTheDocument();
  });

  it('sem player e sem terceiros: nenhum iframe, áudio ou imagem', () => {
    const { container } = render(<MusicList data={musicWith(mockAlbums)} />, { wrapper });

    expect(container.querySelector('iframe, audio, video, img')).toBeNull();
  });

  it('sem nada em rotação, só a lista', () => {
    const none = mockAlbums.map((a) => ({ ...a, inRotation: undefined }));

    render(<MusicList data={musicWith(none)} />, { wrapper });

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Discos e artistas',
    ]);
  });

  it('sem selo de dado fictício, sem carregando nem erro; rodapé da curadoria', () => {
    render(<MusicList data={musicWith(mockAlbums, '2026-11-11')} />, { wrapper });

    expect(screen.queryByRole('note')).toBeNull();
    expect(screen.queryByText('fictício')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('contentinfo')).toHaveTextContent(/Atualizado em: 11.*nov.*2026/);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('via curadoria da Duda');
  });

  it('vazio: mostra o texto de vazio, ou nada com hideEmpty', () => {
    const { rerender } = render(<MusicList data={musicWith([])} />, { wrapper });

    expect(screen.getByText('Nenhum disco registrado ainda.')).toBeInTheDocument();

    rerender(<MusicList data={musicWith([])} hideEmpty />);
    expect(screen.queryByText('Nenhum disco registrado ainda.')).toBeNull();
  });
});

describe('TheaterTimeline (CL-24)', () => {
  it('anos do mais recente ao mais antigo, com "Sem data" por último', () => {
    render(<TheaterTimeline data={theaterWith(mockVisits)} />, { wrapper });

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      '2026',
      '2025',
      'Sem data',
    ]);
    expect(screen.getAllByRole('listitem')).toHaveLength(mockVisits.length);
  });

  it('mostra só o que foi informado: companhia, local e cidade', () => {
    render(<TheaterTimeline data={theaterWith(mockVisits)} />, { wrapper });

    expect(
      screen.getByText('Companhia de exemplo · Teatro de exemplo · Cidade de exemplo'),
    ).toBeInTheDocument();
    expect(screen.getByText('Teatro de exemplo')).toBeInTheDocument();
    expect(screen.getByText('Companhia de exemplo')).toBeInTheDocument();
  });

  it('data no formato do idioma e nota editorial', () => {
    render(<TheaterTimeline data={theaterWith(mockVisits)} />, { wrapper });

    expect(screen.getByText(/^18.*out/)).toBeInTheDocument();
    expect(screen.getByText(/Nota de exemplo sobre a peça/)).toBeInTheDocument();
  });

  it('em inglês', () => {
    window.history.replaceState(null, '', '/en');
    render(<TheaterTimeline data={theaterWith(mockVisits)} />, { wrapper });

    expect(screen.getByRole('heading', { name: 'No date' })).toBeInTheDocument();
    expect(screen.getByText(/Example note about the play/)).toBeInTheDocument();
  });

  it('sem selo, carregando nem erro; vazio mostra o texto, ou nada com hideEmpty', () => {
    const { rerender } = render(<TheaterTimeline data={theaterWith(mockVisits)} />, { wrapper });

    expect(screen.queryByRole('note')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();

    rerender(<TheaterTimeline data={theaterWith([])} />);
    expect(screen.getByText('Nenhuma peça registrada ainda.')).toBeInTheDocument();

    rerender(<TheaterTimeline data={theaterWith([])} hideEmpty />);
    expect(screen.queryByText('Nenhuma peça registrada ainda.')).toBeNull();
  });
});

describe('SectionIndex com destaque', () => {
  it('mostra o destaque quando existe e nada quando não existe', () => {
    render(
      <SectionIndex
        label="Seções"
        items={[
          { to: '/a', title: 'A', highlight: { label: 'Agora', text: 'Algo' } },
          { to: '/b', title: 'B' },
        ]}
      />,
      { wrapper },
    );

    expect(screen.getByText('Agora').parentElement).toHaveTextContent('Agora Algo');
    expect(document.querySelectorAll('.pe-index-highlight')).toHaveLength(1);
  });
});

describe('CuratedFooter (curadoria manual)', () => {
  it('"Atualizado em <dia>", sem hora', () => {
    render(<CuratedFooter updatedAt="2026-11-11" />, { wrapper });

    const foot = screen.getByRole('contentinfo');

    expect(foot).toHaveTextContent(/Atualizado em: 11.*nov.*2026/);
    expect(foot).toHaveTextContent('via curadoria da Duda');
    expect(foot).not.toHaveTextContent(/\d{1,2}:\d{2}/);
    expect(foot).not.toHaveTextContent(/Última sincronização/);
  });

  it('sem data: só a fonte', () => {
    render(<CuratedFooter updatedAt="" />, { wrapper });

    expect(screen.getByRole('contentinfo')).toHaveTextContent(/^via curadoria da Duda$/);
  });

  it('em inglês', () => {
    window.history.replaceState(null, '', '/en');
    render(<CuratedFooter updatedAt="2026-11-11" />, { wrapper });

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      /Updated on: Nov 11, 2026 · via Duda's curation/,
    );
  });
});

describe('páginas inteiras, lendo o conteúdo real, hoje sem discos nem peças (CL-03, CL-20)', () => {
  it('/pessoal/musica: instrumentos, sem carregando, sem texto de vazio, com rodapé', async () => {
    renderApp('/pessoal/musica');

    expect(await screen.findByRole('heading', { level: 1, name: 'Música' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Instrumentos que toco' })).toBeInTheDocument();
    expect(screen.queryByText('Carregando…')).toBeNull();
    expect(screen.queryByText('Nenhum disco registrado ainda.')).toBeNull();
    expect(document.querySelector('.pe-foot')).toHaveTextContent(/^via curadoria da Duda$/);
  });

  it('/personal/theater em inglês: o texto de vazio, sem carregando, com rodapé', async () => {
    window.history.replaceState(null, '', '/en');
    renderApp('/en/personal/theater');

    expect(await screen.findByRole('heading', { level: 1, name: 'Theater' })).toBeInTheDocument();
    expect(screen.getByText('No plays logged yet.')).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).toBeNull();
    expect(document.querySelector('.pe-foot')).toHaveTextContent(/^via /);
  });
});

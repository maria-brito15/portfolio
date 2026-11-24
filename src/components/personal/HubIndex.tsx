import type { ContentBookShelf } from '../../content/schema/book';
import type { ContentFilmShelf } from '../../content/schema/film';
import { formatDate } from '../../content/dates';
import { featuredAlbum, latestPlay } from '../../data/personal/highlights';
import { shelfTotals, type DateOf } from '../../data/personal/shelf';
import type { Album, TheaterVisit } from '../../data/personal/types';
import { routeById } from '../../data/routes';
import type { Tone } from '../../data/tones';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePersonalText } from '../../i18n/usePersonalText';
import SectionIndex, { type SectionIndexItem } from './SectionIndex';

// Cor de cada seção; a do hub (âmbar) vem do grupo "personal".
const SECTION_TONE: Record<string, Tone> = {
  'pessoal-livros': 'violet',
  'pessoal-filmes': 'coral',
  'pessoal-musica': 'cyan',
  'pessoal-teatro': 'pink',
};

// Hub (008, T3.5): índice numerado das seções que têm o que mostrar. Filmes e livros leem a
// prateleira recebida (total com o rótulo de "itens registrados", itens do ano mais recente; livros
// com "lendo agora: título, desde mmm/aaaa"); música e teatro, as listas da curadoria. Seção sem
// nenhum item sai do índice, em vez de levar a uma página vazia. Nada é calculado pelo relógio.
export default function HubIndex({
  films,
  books,
  albums,
  plays,
}: {
  films: ContentFilmShelf;
  books: ContentBookShelf;
  albums: readonly Album[];
  plays: readonly TheaterVisit[];
}) {
  const { lang } = useLanguage();
  const p = usePersonalText();
  const text = p.hub;

  const entry = (
    routeId: string,
    parts: Pick<SectionIndexItem, 'highlight' | 'extra'>,
  ): SectionIndexItem => {
    const route = routeById(routeId)!;

    return {
      to: route.path,
      title: route.label[lang],
      hint: route.desc?.[lang],
      tone: SECTION_TONE[routeId],
      ...parts,
    };
  };

  // "N itens registrados" (ou "N filmes"/"N livros" com `historicoCompleto`) e, quando há data, o
  // mesmo rótulo para o ano mais recente.
  const totalsLine = <T extends { nota?: number }>(
    itens: readonly T[],
    dateOf: DateOf<T>,
    historicoCompleto: boolean,
    kind: 'films' | 'books',
  ) => {
    const totals = shelfTotals(itens, dateOf);
    const label = (n: number) =>
      historicoCompleto
        ? kind === 'films'
          ? p.shelf.films(n)
          : p.shelf.books(n)
        : p.shelf.logged(n);

    return (
      <span className="pe-index-highlight">
        {totals.anoRecente === undefined
          ? label(totals.total)
          : `${label(totals.total)} · ${p.shelf.inYear(label(totals.noAnoRecente), totals.anoRecente)}`}
      </span>
    );
  };

  const items: SectionIndexItem[] = [];

  if (books.itens.length > 0) {
    const reading = books.itens.find((b) => b.estado === 'lendo');
    const since = reading?.iniciadoEm
      ? `, ${p.shelf.readingSince(formatDate(reading.iniciadoEm, lang))}`
      : '';

    items.push(
      entry('pessoal-livros', {
        highlight: reading && { label: text.highlight.books, text: `${reading.titulo}${since}` },
        extra: totalsLine(books.itens, (b) => b.lidoEm, books.historicoCompleto, 'books'),
      }),
    );
  }

  if (films.itens.length > 0) {
    items.push(
      entry('pessoal-filmes', {
        extra: totalsLine(films.itens, (f) => f.assistidoEm, films.historicoCompleto, 'films'),
      }),
    );
  }

  const album = featuredAlbum([...albums]);

  if (albums.length > 0) {
    items.push(
      entry('pessoal-musica', {
        highlight: album && {
          label: album.inRotation ? text.highlight.music : p.music.all,
          text: `${album.title} — ${album.artist}`,
        },
      }),
    );
  }

  const play = latestPlay([...plays]);

  if (plays.length > 0) {
    items.push(
      entry('pessoal-teatro', {
        highlight: play && { label: text.highlight.theater, text: play.title },
      }),
    );
  }

  if (items.length === 0) return null;

  return <SectionIndex label={text.indexLabel} items={items} />;
}

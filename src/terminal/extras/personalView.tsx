// Visão em terminal do espaço cultural (comando `pessoal`, ver `personal.tsx`). Fica em arquivo
// próprio, carregado sob demanda: o comando entra no JS inicial, mas esta visão, que traz as
// fontes de dados e os formatadores, só é baixada quando alguém roda `pessoal`. Lê o conteúdo
// direto (008, TD-012): sem hook, sem carregando nem erro.
import type { ReactNode } from 'react';
import type { Lang } from '../../types';
import { personalEn, personalPt } from '../../i18n/personal';
import { routeById, routeSegment, routes, type Route } from '../../data/routes';
import { films } from '../../content/films.content';
import { books } from '../../content/books.content';
import { formatDate } from '../../content/dates';
import { formatDay, formatRating, groupByYearOf } from '../../data/personal/curation';
import { groupByYear } from '../../data/personal/shelf';
import type { Rating } from '../../data/personal/types';
import { music } from '../../data/personal/music';
import { theater } from '../../data/personal/theater';
import { ActionLine } from '../outputs';
import { RunCommand } from '../pageIndex';

// Textos do terminal no idioma atual (ficam neste chunk lazy, fora do JS inicial).
const termText = (lang: Lang) => (lang === 'pt' ? personalPt : personalEn).term;

// Quantas linhas cada seção mostra no terminal; o resto fica na página própria.
const MAX_LINES = 8;

const HUB = 'pessoal';
const sections = () => routes.filter((r) => r.parent === HUB);

function Index({ lang, error }: { lang: Lang; error?: string }) {
  const text = termText(lang);
  const name = lang === 'pt' ? 'pessoal' : 'personal';

  return (
    <div>
      {error && <p className="t-err">{error}</p>}
      <p className="t-dim">{error ? '' : text.pick}</p>
      <ul className="t-index-list">
        {sections().map((route, i) => (
          <li key={route.id}>
            <RunCommand command={`${name} ${routeSegment(route, lang)}`}>
              <span className="t-ok">[{i + 1}]</span>
              <span className="t-accent">{routeSegment(route, lang)}</span>
              <span className="t-dim">{route.desc?.[lang]}</span>
            </RunCommand>
          </li>
        ))}
      </ul>
      <ActionLine routeId={HUB} />
    </div>
  );
}

// Linhas da seção; sem linha, o estado vazio de sempre.
function Lines({ lang, rows }: { lang: Lang; rows: ReactNode[] }) {
  const text = termText(lang);

  return (
    <div>
      {rows.length === 0 ? (
        <p className="t-dim">{text.empty}</p>
      ) : (
        <ul>
          {rows.slice(0, MAX_LINES).map((row, i) => (
            <li key={i}>{row}</li>
          ))}
        </ul>
      )}
      <p className="t-dim">
        {text.showing(Math.min(rows.length, MAX_LINES), rows.length)} · {text.openPage}
      </p>
    </div>
  );
}

// A nota do conteúdo já foi validada pelo schema (meia em meia estrela, de 0,5 a 5).
const stars = (nota: number, lang: Lang) => formatRating(nota as Rating, lang).stars;

const dim = (text: string) => <span className="t-dim">{text}</span>;

function Books({ lang }: { lang: Lang }) {
  const items = books.itens;
  const read = groupByYear(
    items.filter((b) => b.estado === 'lido'),
    (b) => b.lidoEm,
  ).flatMap((g) => g.itens);
  const ordered = [
    ...items.filter((b) => b.estado === 'lendo'),
    ...read,
    ...items.filter((b) => b.estado !== 'lendo' && b.estado !== 'lido'),
  ];

  return (
    <Lines
      lang={lang}
      rows={ordered.map((b) => (
        <>
          {b.titulo} {dim(`— ${b.autores.join(', ')}`)}
          {b.nota !== undefined && ` ${stars(b.nota, lang)}`}
        </>
      ))}
    />
  );
}

function Films({ lang }: { lang: Lang }) {
  const ordered = groupByYear(films.itens, (f) => f.assistidoEm).flatMap((g) => g.itens);

  return (
    <Lines
      lang={lang}
      rows={ordered.map((f) => (
        <>
          {f.nota === undefined ? '—' : stars(f.nota, lang)} {f.titulo} ({f.ano}){' '}
          {f.assistidoEm && dim(`· ${formatDate(f.assistidoEm, lang)}`)}
        </>
      ))}
    />
  );
}

function Music({ lang }: { lang: Lang }) {
  const items = music.albums;

  return (
    <Lines
      lang={lang}
      rows={[...items.filter((a) => a.inRotation), ...items.filter((a) => !a.inRotation)].map(
        (a) => (
          <>
            {a.title} {dim(`— ${a.artist}${a.year === undefined ? '' : ` (${a.year})`}`)}
          </>
        ),
      )}
    />
  );
}

function Theater({ lang }: { lang: Lang }) {
  return (
    <Lines
      lang={lang}
      rows={groupByYearOf(theater.visits, (v) => v.date)
        .flatMap((g) => g.items)
        .map((v) => {
          const where = [v.company, v.venue, v.city].filter(Boolean).join(' · ');
          const day = v.date ? formatDay(v.date, lang) : '';

          return (
            <>
              {v.title} {dim([where, day].filter(Boolean).join(' · '))}
            </>
          );
        })}
    />
  );
}

const VIEWS: Record<string, (props: { lang: Lang }) => ReactNode> = {
  'pessoal-livros': Books,
  'pessoal-filmes': Films,
  'pessoal-musica': Music,
  'pessoal-teatro': Theater,
};

function SectionView({ route, lang }: { route: Route; lang: Lang }) {
  const View = VIEWS[route.id];

  return (
    <div>
      <p className="t-accent">{routeSegment(route, lang)}</p>
      <View lang={lang} />
      <ActionLine routeId={route.id} />
    </div>
  );
}

// `routeId`: a seção pedida; sem ele, o índice. `unknown`: o que a pessoa digitou e não existe
// (o índice reaparece com o erro, para reensinar).
export default function PersonalView({
  lang,
  routeId,
  unknown,
}: {
  lang: Lang;
  routeId?: string;
  unknown?: string;
}) {
  const route = routeId ? routeById(routeId) : undefined;

  if (route) return <SectionView route={route} lang={lang} />;

  return <Index lang={lang} error={unknown ? termText(lang).unknown(unknown) : undefined} />;
}

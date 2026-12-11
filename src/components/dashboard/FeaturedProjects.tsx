import { Link } from '../../router';
import { useLanguage } from '../../i18n/LanguageContext';
import { catalogText } from '../../i18n/catalogText';
import { catalogProjects } from '../../catalog/projectView';
import { dateText } from '../../catalog/order';
import { books } from '../../content/books.content';
import { films } from '../../content/films.content';
import { homeNumbers, recentActivity } from '../../data/homeData';
import { equivalentPath, routeById } from '../../data/routes';
import ProjectCard from '../catalog/ProjectCard';
import { StarSymbols } from '../catalog/Stars';
import type { BlockProps } from './blockProps';

// Prateleira de pôsteres da home (spec 013, FR-002): os mesmos cartões do catálogo (capa 2:3, nome,
// nota). Sem lista, em destaque = os projetos com selo no dado; com `ids` (a composição da home,
// `homeLayout.ts`), vale a lista na ordem dada; id que não existe é ignorado.
export default function FeaturedProjects({ heading, lead, ids }: BlockProps & { ids?: string[] }) {
  const { lang, t } = useLanguage();
  const h = t.ws.home;
  const page = routeById('projetos')?.path ?? '/projetos';
  const all = catalogProjects();
  const featured = ids
    ? ids.flatMap((id) => all.filter((p) => p.id === id))
    : all.filter((p) => p.badge || p.caseStudy);

  return (
    <section className="home-shelf" aria-labelledby="featured-title">
      <StarSymbols />
      <div className="home-shelf__head">
        <h2 id="featured-title" className="home-shelf__title">
          {heading ?? h.featured}
        </h2>
        <Link to={page} className="home-shelf__more">
          {h.allProjects}
        </Link>
      </div>
      {lead && <p className="home-shelf__lead">{lead}</p>}
      <ul className="catalog__grid home-shelf__grid">
        {featured.map((p) => (
          <ProjectCard key={p.id} project={p} lang={lang} text={catalogText[lang]} />
        ))}
      </ul>
    </section>
  );
}

// Números da home (spec 004, FR-007, FR-008): calculados do conteúdo; contagem zero não aparece.
export function HomeNumbers() {
  const { t } = useLanguage();
  const h = t.ws.home;
  const numbers = homeNumbers(catalogProjects(), films.itens.length, books.itens.length);

  if (numbers.length === 0) return null;

  return (
    <section className="home-shelf" aria-labelledby="numbers-title">
      <div className="home-shelf__head">
        <h2 id="numbers-title" className="home-shelf__title">
          {h.numbersTitle}
        </h2>
      </div>
      <ul className="home-numbers">
        {numbers.map((n) => (
          <li key={n.id}>
            <strong>{n.value}</strong>
            <span>{h.numbers[n.id](n.value)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Atividade recente (spec 004, FR-009, FR-010): até 5 projetos, na ordem do catálogo, com tipo,
// data na regra da 001 e título; o ano com ordem indeterminada é avisado.
export function RecentActivity() {
  const { lang, t } = useLanguage();
  const h = t.ws.home;
  const route = routeById('projeto');
  const items = recentActivity(catalogProjects());

  if (items.length === 0) return null;

  return (
    <section className="home-shelf" aria-labelledby="activity-title">
      <div className="home-shelf__head">
        <h2 id="activity-title" className="home-shelf__title">
          {h.activityTitle}
        </h2>
      </div>
      <ol className="home-activity">
        {items.map(({ project, kind }) => (
          <li key={project.id}>
            <span className="home-activity__date">{dateText(project, lang)}</span>
            <Link
              to={route ? equivalentPath(route, lang, project.id) : '/projetos'}
              className="home-activity__title"
            >
              {project.name[lang]}
            </Link>
            <span className="home-activity__kind">{h.activityKind[kind]}</span>
          </li>
        ))}
      </ol>
      {items.some((i) => i.indeterminate) && (
        <p className="home-shelf__lead">{h.activityUndetermined}</p>
      )}
    </section>
  );
}

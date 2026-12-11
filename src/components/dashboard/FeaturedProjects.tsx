import { Link } from '../../router';
import { useLanguage } from '../../i18n/LanguageContext';
import { catalogText } from '../../i18n/catalogText';
import { catalogProjects } from '../../catalog/projectView';
import { routeById } from '../../data/routes';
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

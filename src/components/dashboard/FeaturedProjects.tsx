import { Link } from '../../router';
import { useLanguage } from '../../i18n/LanguageContext';
import { catalogText } from '../../i18n/catalogText';
import { catalogProjects } from '../../catalog/projectView';
import { dateText } from '../../catalog/order';
import { books } from '../../content/books.content';
import { films } from '../../content/films.content';
import { homeNumbers, recentActivity } from '../../data/homeData';
import { equivalentPath, pathInLang, routeById } from '../../data/routes';
import SectionHead from '../ui/SectionHead';
import ProjectCard from '../catalog/ProjectCard';
import Cover from '../catalog/Cover';
import Stars, { scoreText, StarSymbols } from '../catalog/Stars';
import { caseStudyPath } from '../../catalog/caseLink';
import type { BlockProps } from './blockProps';

// Prateleira da home (spec 013, FR-002; 016 v2, D-102): o primeiro projeto da composição em vitrine
// (cartaz grande, nome, resumo, stack e caminhos reais) e os demais como cartões do catálogo ao lado.
// Sem lista, valem os projetos com selo; com `ids` (`homeLayout.ts`), a ordem dada; id inexistente
// é ignorado. Nota só com nota completa (005 FR-010).
export default function FeaturedProjects({ heading, lead, ids }: BlockProps & { ids?: string[] }) {
  const { lang, t } = useLanguage();
  const h = t.ws.home;
  const text = catalogText[lang];
  const page = pathInLang(routeById('projetos')?.path ?? '/projetos', lang);
  const projectRoute = routeById('projeto');
  const all = catalogProjects();
  const featured = ids
    ? ids.flatMap((id) => all.filter((p) => p.id === id))
    : all.filter((p) => p.badge || p.caseStudy);
  const [lead1, ...rest] = featured;

  if (!lead1) return null;

  const leadHref = projectRoute ? equivalentPath(projectRoute, lang, lead1.id) : page;
  const caseHref = caseStudyPath(lead1, lang);
  const labels = { unrated: text.unrated, partial: text.partial, rated: text.rated };

  return (
    <section className="home-shelf home-shelf--featured" aria-labelledby="featured-title">
      <StarSymbols />
      <SectionHead
        id="featured-title"
        kicker={h.featuredKicker}
        title={heading ?? h.featured}
        more={{ to: page, label: h.allProjects }}
      />
      {lead && <p className="home-shelf__lead">{lead}</p>}
      <div className="showcase">
        <article className="showcase__lead" aria-labelledby={`showcase-${lead1.id}`}>
          <div className="showcase__poster">
            <Cover
              name={lead1.name[lang]}
              index={lead1.index}
              badge={lead1.badge?.[lang]}
              credit={dateText(lead1, lang)}
            />
          </div>
          <div className="showcase__body">
            <p className="showcase__count" aria-hidden="true">
              01 / {String(featured.length).padStart(2, '0')}
            </p>
            <h3 className="showcase__name" id={`showcase-${lead1.id}`}>
              <Link to={leadHref}>{lead1.name[lang]}</Link>
            </h3>
            <p className="showcase__meta">
              {/* Spec 017: sem data, sem o item (a linha de atividade mantém a coluna vazia). */}
              {dateText(lead1, lang) && <span>{dateText(lead1, lang)}</span>}
              {lead1.status && <span>{lead1.status[lang]}</span>}
              <span>
                {lead1.score.state === 'complete' ? (
                  <Stars score={lead1.score} lang={lang} labels={labels} />
                ) : (
                  scoreText(lead1.score, lang, labels).visible
                )}
              </span>
            </p>
            {lead1.summary && <p className="showcase__summary">{lead1.summary[lang]}</p>}
            <ul className="showcase__stack" aria-label={h.stack}>
              {lead1.stack.map((tag) => (
                <li key={tag.id}>{tag.label[lang]}</li>
              ))}
            </ul>
            {caseHref && (
              <p className="showcase__actions">
                <Link to={caseHref} className="showcase__case">
                  {h.caseStudy}
                </Link>
              </p>
            )}
          </div>
        </article>
        {rest.length > 0 && (
          <ul className="catalog__grid showcase__rest">
            {rest.map((p) => (
              <ProjectCard key={p.id} project={p} lang={lang} text={text} />
            ))}
          </ul>
        )}
      </div>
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
    <section className="home-shelf home-shelf--numbers" aria-labelledby="numbers-title">
      <h2 id="numbers-title" className="kicker kicker--plain">
        {h.numbersTitle}
      </h2>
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
      <SectionHead id="activity-title" title={h.activityTitle} />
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

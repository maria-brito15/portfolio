import { CASE_STUDY_FILTER } from '../../catalog/filters';
import { dateText } from '../../catalog/order';
import { formatScore } from '../../catalog/score';
import type { CatalogProject } from '../../catalog/projectView';
import type { CatalogText } from '../../i18n/catalogText';
import { equivalentPath, routeById } from '../../data/routes';
import { Link } from '../../router';
import type { Lang } from '../../types';
import Cover from './Cover';
import Stars, { scoreText } from './Stars';

// Cartão do catálogo (spec 005, TD-012). O nome é o único link e é esticado por `::after` sobre o
// cartão; o resto é texto. A capa é decorativa (o nome já está no link).
interface ProjectCardProps {
  project: CatalogProject;
  lang: Lang;
  text: CatalogText;
}

export default function ProjectCard({ project, lang, text }: ProjectCardProps) {
  const route = routeById('projeto');
  const labels = { unrated: text.unrated, partial: text.partial, rated: text.rated };
  const name = project.name[lang];
  const date = dateText(project, lang);

  return (
    <li
      className="pcard"
      // Spec 005, TD-002: o boot filtra por CSS antes da hidratação lendo estes atributos.
      data-stack={project.stack.map((tag) => tag.id).join(' ')}
      // Spec 017: sem data, sem `data-ano` (o filtro de ano do boot esconde, igual à página).
      data-ano={project.start ? String(project.start.year) : undefined}
      data-tipo={project.caseStudy ? CASE_STUDY_FILTER : ''}
    >
      <div className="pcard__poster">
        <Cover name={name} index={project.index} badge={project.badge?.[lang]} credit={date} />
        {/* Nota no canto do pôster (spec 014, FR-002): só com nota completa. Decorativa: as
            estrelas abaixo já dizem a nota ao leitor de tela. */}
        {project.score.state === 'complete' && project.score.centis !== undefined && (
          <span className="pcard__score" aria-hidden="true">
            ★ {formatScore(project.score.centis, lang)}
          </span>
        )}
      </div>
      <div className="pcard__body">
        <h3 className="pcard__name">
          <Link
            to={route ? equivalentPath(route, lang, project.id) : '/projetos'}
            className="pcard__link"
          >
            {name}
          </Link>
        </h3>
        <div className="pcard__meta">
          {/* Spec 016, D-004: estrelas só com nota completa; sem ela, o texto "sem nota" (005 FR-010:
              nenhuma estrela cheia, nunca 0), sem a fileira de estrelas vazias em todo cartão. */}
          {project.score.state === 'complete' ? (
            <Stars score={project.score} lang={lang} labels={labels} />
          ) : (
            <span className="pcard__unrated">{scoreText(project.score, lang, labels).visible}</span>
          )}
          {date && <span className="pcard__date">{date}</span>}
        </div>
        <p className="pcard__stack">{project.stack.map((tag) => tag.label[lang]).join(' · ')}</p>
        {project.summary && <p className="pcard__summary">{project.summary[lang]}</p>}
        {project.caseStudy && <p className="pcard__case">{text.caseStudy}</p>}
      </div>
    </li>
  );
}

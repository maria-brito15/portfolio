import { useMemo, type ReactNode } from 'react';
import { coverTone } from '../catalog/cover';
import { dateText } from '../catalog/order';
import { catalogProjects, textOf, type CatalogProject } from '../catalog/projectView';
import Cover from '../components/catalog/Cover';
import RubricExplainer from '../components/catalog/RubricExplainer';
import ScorePanel from '../components/catalog/ScorePanel';
import { StarSymbols } from '../components/catalog/Stars';
import Rich from '../components/RichText';
import { rubric } from '../content/rubric.content';
import { equivalentPath, findPageByPath, routeById, slugFromPath } from '../data/routes';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { catalogText } from '../i18n/catalogText';
import { Link, useRouter } from '../router';
import type { Lang } from '../types';
import NotFound from './NotFound';
import '../styles/catalog.css';

// Detalhe de um projeto (spec 005, FR-006, FR-012): só mostra o que existe. Papel, equipe, estado,
// demonstração, repositório, estudo de caso, versões e imagens que o dado não traz simplesmente não
// aparecem (nenhuma linha vazia, nenhum botão quebrado). Os links externos são `https` (o schema já
// recusa o resto; aqui se confere de novo), sem rastreamento e sem `target` forçado.
const isHttps = (url: string | undefined): url is string =>
  url !== undefined && /^https:\/\//.test(url);

function caseStudyPath(project: CatalogProject, lang: Lang): string | undefined {
  if (!project.caseStudy) return undefined;

  const route = findPageByPath(project.caseStudy);

  return route ? equivalentPath(route, lang) : undefined;
}

export function ProjectView({ project }: { project: CatalogProject }) {
  const { lang } = useLanguage();
  const text = catalogText[lang];
  const name = project.name[lang];
  const list = routeById('projetos');
  const caseHref = caseStudyPath(project, lang);
  const role = textOf(project.role, lang);
  const team = textOf(project.team, lang);
  const status = textOf(project.status, lang);
  const headline = [String(project.start.year), role, status].filter(Boolean).join(' · ');
  const sheet: [string, ReactNode][] = [
    [text.fields.period, dateText(project, lang)],
    [text.fields.stack, project.stack.map((tag) => tag.label[lang]).join(', ')],
    ...(role ? ([[text.fields.role, role]] as [string, ReactNode][]) : []),
    ...(team ? ([[text.fields.team, team]] as [string, ReactNode][]) : []),
    ...(status ? ([[text.fields.status, status]] as [string, ReactNode][]) : []),
  ];

  useDocumentMeta('projeto', project.id);

  return (
    <article
      className="pdetail"
      aria-labelledby="projeto-titulo"
      data-tone={coverTone(project.index)}
    >
      <StarSymbols />
      <nav className="pdetail__trail" aria-label={text.breadcrumb}>
        <Link to={list ? equivalentPath(list, lang) : '/projetos'}>{list?.label[lang]}</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{name}</span>
      </nav>
      {/* Faixa de destaque no tom da capa (spec 012, FR-005, TD-004): só decoração, sem texto. */}
      <div className="pdetail__backdrop" aria-hidden="true" />

      <header className="pdetail__head">
        <div className="pdetail__cover">
          <Cover name={name} index={project.index} badge={project.badge?.[lang]} />
        </div>
        <div className="pdetail__info">
          <p className="pdetail__line">{headline}</p>
          <h1 id="projeto-titulo">{name}</h1>
          {/* Painel de nota (spec 014, FR-001): número, estrelas e aprovação da mesma nota. */}
          <ScorePanel
            rubric={rubric}
            rating={{ scores: project.scores, score: project.score }}
            lang={lang}
            text={text}
          />
          {project.summary && <p className="pdetail__summary">{project.summary[lang]}</p>}
          <ul className="pdetail__tags" aria-label={text.fields.stack}>
            {project.stack.map((tag) => (
              <li key={tag.id}>{tag.label[lang]}</li>
            ))}
          </ul>
          <div className="pdetail__actions">
            {isHttps(project.demo) && (
              <a className="btn" href={project.demo} rel="noopener noreferrer">
                {text.demo}
              </a>
            )}
            {isHttps(project.repo) && (
              <a className="btn" href={project.repo} rel="noopener noreferrer">
                {text.repo}
              </a>
            )}
            {caseHref && (
              <Link className="btn" to={caseHref}>
                {text.readCase}
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="pdetail__sec" aria-labelledby="ficha-titulo">
        <h2 id="ficha-titulo">{text.sheetTitle}</h2>
        <dl className="pdetail__sheet">
          {sheet.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="pdetail__sec" aria-labelledby="sobre-titulo">
        <h2 id="sobre-titulo">{text.aboutTitle}</h2>
        <p className="pdetail__about">
          <Rich text={project.description[lang]} />
        </p>
        {project.highlights && (
          <ul className="pdetail__highlights">
            {project.highlights.map((item, index) => (
              <li key={index}>
                <Rich text={item[lang]} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {project.versions && project.versions.length > 0 && (
        <section className="pdetail__sec" aria-labelledby="versoes-titulo">
          <h2 id="versoes-titulo">{text.versionsTitle}</h2>
          <ol className="pdetail__versions">
            {project.versions.map((version) => (
              <li key={version.label}>
                <h3>{version.label}</h3>
                <p className="pdetail__vstack">{version.stack[lang]}</p>
                <p>
                  <Rich text={version.description[lang]} />
                </p>
                {version.points.length > 0 && (
                  <ul>
                    {version.points.map((point, index) => (
                      <li key={index}>
                        <Rich text={point[lang]} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {project.images.length > 0 && (
        <section className="pdetail__sec" aria-labelledby="imagens-titulo">
          <h2 id="imagens-titulo">{text.imagesTitle}</h2>
          <div className="pdetail__images">
            {project.images.map((image) => (
              <figure key={image.path}>
                <img
                  src={image.path}
                  alt={image.alt[lang]}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ))}
          </div>
        </section>
      )}

      <RubricExplainer
        rubric={rubric}
        lang={lang}
        text={text}
        idPrefix="nota"
        project={{ scores: project.scores, score: project.score }}
      />
    </article>
  );
}

export default function ProjectDetail() {
  const { path } = useRouter();
  const slug = slugFromPath(path);
  const project = useMemo(() => catalogProjects().find((p) => p.id === slug), [slug]);

  return project ? <ProjectView project={project} /> : <NotFound />;
}

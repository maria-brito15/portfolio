import { useMemo, useState, type ReactNode } from 'react';
import { coverTone } from '../catalog/cover';
import { caseStudyPath } from '../catalog/caseLink';
import { dateText } from '../catalog/order';
import { catalogProjects, textOf, type CatalogProject } from '../catalog/projectView';
import Cover from '../components/catalog/Cover';
import RubricExplainer from '../components/catalog/RubricExplainer';
import ScorePanel from '../components/catalog/ScorePanel';
import { StarSymbols } from '../components/catalog/Stars';
import Lightbox from '../components/Lightbox';
import Rich from '../components/RichText';
import { rubric } from '../content/rubric.content';
import { equivalentPath, routeById, slugFromPath } from '../data/routes';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { catalogText } from '../i18n/catalogText';
import { Link, useRouter } from '../router';
import NotFound from './NotFound';
import '../styles/catalog.css';

// Detalhe de um projeto (spec 005, FR-006, FR-012): só mostra o que existe. Papel, equipe, estado,
// demonstração, repositório, estudo de caso, versões e imagens que o dado não traz simplesmente não
// aparecem (nenhuma linha vazia, nenhum botão quebrado). Os links externos são `https` (o schema já
// recusa o resto; aqui se confere de novo), sem rastreamento e sem `target` forçado.
const isHttps = (url: string | undefined): url is string =>
  url !== undefined && /^https:\/\//.test(url);

export function ProjectView({ project }: { project: CatalogProject }) {
  const { lang, t } = useLanguage();
  const text = catalogText[lang];
  const name = project.name[lang];
  const list = routeById('projetos');
  const caseHref = caseStudyPath(project, lang);
  const role = textOf(project.role, lang);
  const team = textOf(project.team, lang);
  const status = textOf(project.status, lang);
  // Spec 017: projeto sem data não mostra ano no título nem a linha "Período" na ficha.
  const period = dateText(project, lang);
  const headline = [project.start ? String(project.start.year) : undefined, role, status]
    .filter(Boolean)
    .join(' · ');
  const sheet: [string, ReactNode][] = [
    ...(period ? ([[text.fields.period, period]] as [string, ReactNode][]) : []),
    [text.fields.stack, project.stack.map((tag) => tag.label[lang]).join(', ')],
    ...(role ? ([[text.fields.role, role]] as [string, ReactNode][]) : []),
    ...(team ? ([[text.fields.team, team]] as [string, ReactNode][]) : []),
    ...(status ? ([[text.fields.status, status]] as [string, ReactNode][]) : []),
  ];

  const [openImage, setOpenImage] = useState<number | null>(null);
  const gallery = project.images.map((image) => ({ src: image.path, alt: image.alt[lang] }));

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
      {/* Faixa de destaque no tom da capa (012 FR-005; 016 D-006): só decoração, sem texto, com a
          mesma forma geométrica do pôster em escala grande. */}
      <div className="pdetail__backdrop" aria-hidden="true">
        <span className="pdetail__art" />
      </div>

      <header className="pdetail__head">
        <div className="pdetail__cover">
          <Cover
            name={name}
            index={project.index}
            badge={project.badge?.[lang]}
            credit={dateText(project, lang)}
          />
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

      {/* Ficha técnica como faixa editorial logo abaixo da abertura (016 v2, D-106). */}
      <section className="pdetail__sheetband" aria-labelledby="ficha-titulo">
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

      <div className="pdetail__body">
        <div className="pdetail__main">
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
                  <li key={version.label} className="pdetail__version">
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
              {/* Spec 016, FR-015: cada cena abre no lightbox já testado (teclado, Escape, foco de volta). */}
              <ul className="pdetail__images">
                {project.images.map((image, index) => (
                  <li key={image.path}>
                    <button
                      type="button"
                      className="pdetail__scene"
                      onClick={() => setOpenImage(index)}
                      aria-label={t.lightbox.open(image.alt[lang])}
                    >
                      <img
                        src={image.path}
                        alt={image.alt[lang]}
                        width={image.width}
                        height={image.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              {openImage !== null && (
                <Lightbox
                  images={gallery}
                  index={openImage}
                  onIndexChange={setOpenImage}
                  onClose={() => setOpenImage(null)}
                />
              )}
            </section>
          )}

          <RubricExplainer
            rubric={rubric}
            lang={lang}
            text={text}
            idPrefix="nota"
            project={{ scores: project.scores, score: project.score }}
          />
        </div>
      </div>
    </article>
  );
}

export default function ProjectDetail() {
  const { path } = useRouter();
  const slug = slugFromPath(path);
  const project = useMemo(() => catalogProjects().find((p) => p.id === slug), [slug]);

  return project ? <ProjectView project={project} /> : <NotFound />;
}

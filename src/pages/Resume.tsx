import type { Lang } from '../types';
import type { ContentContact } from '../content/schema/contact';
import type { ContentExperienceGroup } from '../content/schema/experience';
import type { ContentImage } from '../content/schema/image';
import type { ContentProgram } from '../content/schema/academics';
import type { ContentProject } from '../content/schema/project';
import type { ContentResume } from '../content/schema/resume';
import type { ContentSkillGroup } from '../content/schema/skills';
import { academics } from '../content/academics.content';
import { contact } from '../content/contact.content';
import { experienceGroups } from '../content/experiences.content';
import { projects } from '../content/projects.content';
import { resume } from '../content/resume.content';
import { skillGroups } from '../content/skills.content';
import { equivalentPath, findPageByPath, routeById } from '../data/routes';
import DocPage, { DocSection } from '../components/DocPage';
import ExpandableText from '../components/ExpandableText';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import { useHydrated } from '../hooks/useHydrated';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { resumeText } from '../i18n/resumeText';
import { Link } from '../router';
import { skillSince } from '../utils/skillSince';

// Currículo (spec 007, FR-001, FR-002, FR-006, TD-007, TD-009). Lê só o conteúdo da 003. As seis seções
// têm ids FIXOS: os redirecionamentos 301 de `/sobre`, `/experiencias` e `/habilidades` apontam para
// `#sobre`, `#experiencias` e `#competencias` (T3.1). Reconhecimentos vêm de
// `featuredProjects[].award`, formação de `academics.programs` e idiomas de `resume.languages`.
export const RESUME_SECTION_IDS = {
  about: 'sobre',
  projects: 'projetos-em-destaque',
  experience: 'experiencias',
  skills: 'competencias',
  education: 'formacao',
  awards: 'reconhecimentos',
} as const;

export interface ResumeData {
  resume: ContentResume;
  /** Foto opcional no COMPONENTE; no conteúdo real ela é obrigatória e sempre aparece. */
  contact: Pick<ContentContact, 'email' | 'github' | 'linkedin'> & { photo?: ContentImage };
  projects: ContentProject[];
  experienceGroups: ContentExperienceGroup[];
  skillGroups: ContentSkillGroup[];
  programs: ContentProgram[];
}

const AWARDS_GROUP = 'awards';

const mailAddress = (href: string) => href.replace(/^mailto:/, '');

function caseStudyPath(caseStudy: string | undefined, lang: Lang): string | undefined {
  if (!caseStudy) return undefined;

  const route = findPageByPath(caseStudy);

  return route ? equivalentPath(route, lang) : undefined;
}

// O botão de imprimir só vale com JavaScript: sem ele (ou com o pacote falho) fica oculto e a
// impressão pelo menu do navegador continua valendo. `[data-ready]` liga no CSS (TD-002).
function PrintAction({ label, hint }: { label: string; hint: string }) {
  const ready = useHydrated();

  return (
    <div className="doc-actions" data-ready={ready ? '' : undefined}>
      <button type="button" className="btn doc-print" onClick={() => window.print()}>
        {label}
      </button>
      <span className="t-dim doc-print">{hint}</span>
    </div>
  );
}

export function ResumeView({ data }: { data: ResumeData }) {
  const { lang } = useLanguage();
  const text = resumeText[lang];
  const projectById = new Map(data.projects.map((project) => [project.id, project]));
  const projectRoute = routeById('projeto');
  const academicsRoute = routeById('academico');
  const projectPath = (id: string) =>
    projectRoute ? equivalentPath(projectRoute, lang, id) : '/projetos';

  const experiences = data.experienceGroups
    .filter((group) => group.id !== AWARDS_GROUP)
    .flatMap((group) => group.items.map((item) => ({ item, kind: group.title[lang] })));
  const firstYear = experiences.length
    ? Math.min(...experiences.map(({ item }) => item.period.start.year))
    : undefined;
  const awards = data.resume.featuredProjects.flatMap((featured) =>
    featured.award ? [{ featured, project: projectById.get(featured.project as string) }] : [],
  );
  const { photo } = data.contact;

  const sections = [
    { id: RESUME_SECTION_IDS.about, title: text.sections.about },
    { id: RESUME_SECTION_IDS.projects, title: text.sections.projects },
    { id: RESUME_SECTION_IDS.experience, title: text.sections.experience },
    { id: RESUME_SECTION_IDS.skills, title: text.sections.skills },
    { id: RESUME_SECTION_IDS.education, title: text.sections.education },
    ...(awards.length > 0 ? [{ id: RESUME_SECTION_IDS.awards, title: text.sections.awards }] : []),
  ];
  const numberOf = (id: string) => sections.findIndex((section) => section.id === id) + 1;

  return (
    <DocPage sections={sections} actions={<PrintAction label={text.print} hint={text.printHint} />}>
      <header className="doc-head">
        <h1>{data.resume.name}</h1>
        <p className="doc-headline">{data.resume.headline[lang]}</p>
        <p className="doc-muted">{data.resume.location[lang]}</p>
        <ul className="doc-contacts">
          <li>
            <a href={data.contact.email}>{mailAddress(data.contact.email)}</a>
          </li>
          <li>
            <a href={data.contact.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={data.contact.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
        </ul>
      </header>

      <DocSection
        id={RESUME_SECTION_IDS.about}
        index={numberOf(RESUME_SECTION_IDS.about)}
        title={text.sections.about}
      >
        <div className={photo ? 'doc-about has-photo' : 'doc-about'}>
          {photo && (
            <img
              className="doc-photo"
              src={photo.path}
              alt={photo.alt[lang]}
              width={photo.width}
              height={photo.height}
              decoding="async"
            />
          )}
          <div className="doc-about-text">
            {data.resume.summary.map((paragraph) => (
              <p key={paragraph.pt.slice(0, 24)}>{paragraph[lang]}</p>
            ))}
          </div>
        </div>
      </DocSection>

      <DocSection
        id={RESUME_SECTION_IDS.projects}
        index={numberOf(RESUME_SECTION_IDS.projects)}
        title={text.sections.projects}
      >
        {data.resume.featuredProjects.map((featured) => {
          const id = featured.project as string;
          const project = projectById.get(id);
          const caseHref = caseStudyPath(project?.caseStudy, lang);

          return (
            <article className="doc-entry" key={id}>
              <div className="doc-entry-head">
                <h3>
                  {project ? <Link to={projectPath(id)}>{project.name[lang]}</Link> : id}{' '}
                  <span className="doc-muted">— {featured.subtitle[lang]}</span>
                </h3>
                <span className="doc-entry-links">
                  {caseHref && <Link to={caseHref}>{text.caseLink} →</Link>}
                  {project?.repo && (
                    <a href={project.repo} target="_blank" rel="noopener noreferrer">
                      {text.repoLink} →
                    </a>
                  )}
                </span>
              </div>
              <ul>
                {featured.points.map((point) => (
                  <li key={point.pt.slice(0, 24)}>{point[lang]}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </DocSection>

      <DocSection
        id={RESUME_SECTION_IDS.experience}
        index={numberOf(RESUME_SECTION_IDS.experience)}
        title={text.sections.experience}
        summary={
          firstYear === undefined
            ? undefined
            : text.experienceSummary(experiences.length, firstYear)
        }
      >
        <ol className="xp-list">
          {experiences.map(({ item, kind }, index) => (
            <Card as="li" className="xp-card" key={item.id}>
              <div className="xp-head">
                <span className="xp-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{item.role[lang]}</h3>
                  <p className="xp-org">
                    {item.org[lang]} <span className="doc-muted">· {kind}</span>
                  </p>
                </div>
                <span className="doc-date">{item.period.label[lang]}</span>
              </div>
              <ExpandableText id={`exp-${item.id}`} text={item.description[lang]} />
              {item.tag && (
                <ul className="xp-tags">
                  <Chip as="li">{item.tag[lang]}</Chip>
                </ul>
              )}
            </Card>
          ))}
        </ol>
      </DocSection>

      <DocSection
        id={RESUME_SECTION_IDS.skills}
        index={numberOf(RESUME_SECTION_IDS.skills)}
        title={text.sections.skills}
        summary={text.skillsSummary}
      >
        <div className="sk-grid">
          {data.skillGroups.map((group) => (
            <div className="sk-group" key={group.id}>
              <h3 className="doc-group-title">{group.title[lang]}</h3>
              <ul>
                {group.items.map((skill) => {
                  const time = skillSince(skill.since, lang);
                  const detail =
                    skill.since === undefined
                      ? undefined
                      : text.since(skill.since, skill.source?.[lang]);

                  return (
                    <li key={skill.name}>
                      <span>{skill.name}</span>
                      {time && (
                        <span className="sk-time" title={detail}>
                          {time}
                          <span className="sr-only"> — {detail}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <h3 className="doc-group-title sk-areas-title">{text.skillAreas}</h3>
        <dl className="doc-kv">
          {data.resume.skillAreas.map((area) => (
            <div key={area.label.pt}>
              <dt>{area.label[lang]}</dt>
              <dd>{area.text[lang]}</dd>
            </div>
          ))}
        </dl>
      </DocSection>

      <DocSection
        id={RESUME_SECTION_IDS.education}
        index={numberOf(RESUME_SECTION_IDS.education)}
        title={text.sections.education}
      >
        <ol className="xp-list">
          {[...data.programs].reverse().map((program, index) => (
            <Card as="li" className="xp-card" key={program.id}>
              <div className="xp-head">
                <span className="xp-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{program.degree[lang]}</h3>
                  <p className="xp-org">{program.institution}</p>
                </div>
                <span className="doc-date">
                  {program.start}–{program.end}
                  {program.expected ? ` (${text.expected})` : ''}
                </span>
              </div>
            </Card>
          ))}
        </ol>
        <p>
          <strong>{text.languagesLabel}:</strong> {data.resume.languages[lang]}
        </p>
        <p className="no-print">
          <Link to={academicsRoute ? equivalentPath(academicsRoute, lang) : '/academico'}>
            {text.academicsLink}
          </Link>
        </p>
      </DocSection>

      {awards.length > 0 && (
        <DocSection
          id={RESUME_SECTION_IDS.awards}
          index={numberOf(RESUME_SECTION_IDS.awards)}
          title={text.sections.awards}
          summary={text.awardsSummary(awards.length)}
        >
          <ul className="aw-list">
            {awards.map(({ featured, project }) => (
              <Card as="li" className="xp-card aw-card" key={featured.project as string}>
                <h3>{featured.award?.[lang]}</h3>
                {project && (
                  <p className="xp-org">
                    <Link to={projectPath(project.id)}>{project.name[lang]}</Link>
                  </p>
                )}
              </Card>
            ))}
          </ul>
        </DocSection>
      )}
    </DocPage>
  );
}

export default function Resume() {
  useDocumentMeta('curriculo');

  return (
    <ResumeView
      data={{
        resume,
        contact,
        projects,
        experienceGroups,
        skillGroups,
        programs: academics.programs,
      }}
    />
  );
}

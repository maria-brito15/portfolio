import type { ReactNode } from 'react';
import RichText from '../components/RichText';
import DocPage, { DocSection } from '../components/DocPage';
import ExpandableText from '../components/ExpandableText';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import { academics as realAcademics } from '../content/academics.content';
import { contact as realContact } from '../content/contact.content';
import { experienceGroups as realExperienceGroups } from '../content/experiences.content';
import { pick, skillName } from '../content/pick';
import { projects as realProjects } from '../content/projects.content';
import { resume as realResume } from '../content/resume.content';
import type { ContentAcademics } from '../content/schema/academics';
import type { ContentContact } from '../content/schema/contact';
import type { ContentExperienceGroup } from '../content/schema/experience';
import type { ContentProject } from '../content/schema/project';
import type { ContentResume } from '../content/schema/resume';
import type { ContentSkillGroup } from '../content/schema/skills';
import { skillGroups as realSkillGroups } from '../content/skills.content';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router';
import '../styles/print.css';

// Currículo (spec 007, T2.2, FR-001, FR-002, FR-006, FR-013). Só lê o conteúdo da 003; o texto de interface
// vem de `ui.ts`. Os ids das seções são fixos: os redirecionamentos da T3.1 apontam para `#sobre`,
// `#experiencias` e `#competencias`.
export const RESUME_SECTION_IDS = {
  about: 'sobre',
  featured: 'projetos-em-destaque',
  experience: 'experiencias',
  skills: 'competencias',
  education: 'formacao',
  awards: 'reconhecimentos',
} as const;

// O grupo de experiências que o currículo mostra na seção "Reconhecimentos" (e não em "Experiências").
const AWARDS_GROUP_ID = 'awards';

export interface ResumeContent {
  resume: ContentResume;
  // A foto é obrigatória no conteúdo real; o componente aceita ausência (FR-006).
  contact: Omit<ContentContact, 'photo'> & { photo?: ContentContact['photo'] };
  projects: ContentProject[];
  experienceGroups: ContentExperienceGroup[];
  skillGroups: ContentSkillGroup[];
  academics: Pick<ContentAcademics, 'programs'>;
}

const realContent: ResumeContent = {
  resume: realResume,
  contact: realContact,
  projects: realProjects,
  experienceGroups: realExperienceGroups,
  skillGroups: realSkillGroups,
  academics: realAcademics,
};

export function ResumeView({ content }: { content: ResumeContent }) {
  const { lang, t } = useLanguage();
  const r = t.resume;
  const { resume, contact, projects, experienceGroups, skillGroups, academics } = content;
  const ids = RESUME_SECTION_IDS;

  const projectById = new Map(projects.map((p) => [p.id, p]));
  const featured = resume.featuredProjects.map((f) => ({ f, project: projectById.get(f.project) }));
  const awards = featured.filter(({ f }) => f.award !== undefined);
  const experiences = experienceGroups
    .filter((g) => g.id !== AWARDS_GROUP_ID)
    .flatMap((g) => g.items.map((item) => ({ item, kind: pick(g.title, lang) })));

  const sections = [
    { id: ids.about, title: r.sections.about },
    { id: ids.featured, title: r.sections.featured },
    { id: ids.experience, title: r.sections.experience },
    { id: ids.skills, title: r.sections.skills },
    { id: ids.education, title: r.sections.education },
    ...(awards.length > 0 ? [{ id: ids.awards, title: r.sections.awards }] : []),
  ];

  const actions: ReactNode = (
    <div className="doc-actions">
      <button type="button" className="btn" onClick={() => window.print()}>
        {r.print}
      </button>
      <span className="t-dim">{r.printHint}</span>
    </div>
  );

  const section = (id: string) => sections.findIndex((s) => s.id === id) + 1;
  const title = (id: string) => sections.find((s) => s.id === id)?.title;

  return (
    <DocPage sections={sections} actions={actions}>
      <header className="doc-head">
        <h1>{resume.name}</h1>
        <p className="doc-headline">{pick(resume.headline, lang)}</p>
        <p className="doc-muted">{pick(resume.location, lang)}</p>
        <ul className="doc-contacts">
          <li>
            <a href={contact.email}>{contact.email.replace(/^mailto:/, '')}</a>
          </li>
          <li>
            <a href={contact.github} target="_blank" rel="noopener noreferrer">
              {r.github}
            </a>
          </li>
          <li>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
              {r.linkedin}
            </a>
          </li>
        </ul>
      </header>

      <DocSection id={ids.about} index={section(ids.about)} title={title(ids.about)}>
        {contact.photo && (
          <img
            className="resume-photo"
            src={contact.photo.path}
            alt={pick(contact.photo.alt, lang)}
            width={contact.photo.width}
            height={contact.photo.height}
            loading="lazy"
          />
        )}
        {resume.summary.map((paragraph) => (
          <p key={paragraph.pt}>{pick(paragraph, lang)}</p>
        ))}
      </DocSection>

      <DocSection id={ids.featured} index={section(ids.featured)} title={title(ids.featured)}>
        {featured.map(({ f, project }) => {
          // O subtítulo do conteúdo é "descrição · ano · contexto · ...": a descrição vira a linha de
          // apoio e o resto, a ficha ao lado (016 v2, D-112). O texto continua inteiro e na ordem.
          const [tagline, ...meta] = pick(f.subtitle, lang).split(' · ');

          return (
            <article className="doc-entry" key={f.project}>
              <div className="doc-entry-head">
                <h3>
                  {project ? pick(project.name, lang) : f.project}{' '}
                  <span className="doc-entry-tagline">
                    <span className="doc-entry-sep">— </span>
                    {tagline}
                  </span>
                </h3>
                {meta.length > 0 && (
                  <p className="doc-entry-meta">
                    {meta.map((item) => (
                      <span key={item}>
                        <span className="doc-entry-sep"> · </span>
                        {item}
                      </span>
                    ))}
                  </p>
                )}
                {f.award && <p className="doc-award">{pick(f.award, lang)}</p>}
                {(project?.caseStudy || project?.repo) && (
                  <p className="doc-entry-links">
                    {project?.caseStudy && <Link to={project.caseStudy}>{r.caseStudy} →</Link>}
                    {project?.repo && (
                      <a href={project.repo} target="_blank" rel="noopener noreferrer">
                        {r.github} →
                      </a>
                    )}
                  </p>
                )}
              </div>
              <ul className="doc-entry-points">
                {f.points.map((point) => (
                  <li key={point.pt}>
                    <RichText text={pick(point, lang)} />
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </DocSection>

      <DocSection id={ids.experience} index={section(ids.experience)} title={title(ids.experience)}>
        <ol className="xp-list">
          {experiences.map(({ item, kind }, i) => (
            <Card as="li" className="xp-card" key={item.id}>
              <div className="xp-head">
                <span className="xp-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{pick(item.role, lang)}</h3>
                  <p className="xp-org">
                    {pick(item.org, lang)} <span className="doc-muted">· {kind}</span>
                  </p>
                </div>
                <span className="doc-date">{pick(item.period.label, lang)}</span>
              </div>
              <ExpandableText className="xp-desc" text={pick(item.description, lang)} />
              {item.points && (
                <ul className="xp-points">
                  {item.points.map((point, index) => (
                    <li key={index}>
                      <RichText text={pick(point, lang)} />
                    </li>
                  ))}
                </ul>
              )}
              {item.tag && (
                <ul className="xp-tags">
                  <Chip as="li">{pick(item.tag, lang)}</Chip>
                </ul>
              )}
            </Card>
          ))}
        </ol>
      </DocSection>

      <DocSection id={ids.skills} index={section(ids.skills)} title={title(ids.skills)}>
        <div className="sk-grid">
          {skillGroups.map((group) => (
            <div className="sk-group" key={group.id}>
              <h3 className="doc-group-title">{pick(group.title, lang)}</h3>
              <ul>
                {group.items.map((skill) => (
                  <li key={skillName(skill, 'pt')}>
                    <span>{skillName(skill, lang)}</span>
                    {skill.since !== undefined && skill.source !== undefined && (
                      <span className="sk-time">
                        {r.since(skill.since, pick(skill.source, lang))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection id={ids.education} index={section(ids.education)} title={title(ids.education)}>
        <ol className="xp-list">
          {[...academics.programs].reverse().map((p, i) => (
            <Card as="li" className="xp-card" key={p.id}>
              <div className="xp-head">
                <span className="xp-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{pick(p.degree, lang)}</h3>
                  <p className="xp-org">{p.institution}</p>
                </div>
                <span className="doc-date">
                  {p.start}–{p.end}
                  {p.expected ? ` (${r.expected})` : ''}
                </span>
              </div>
            </Card>
          ))}
        </ol>
        <p>
          <strong>{r.languagesLabel}:</strong> {pick(resume.languages, lang)}
        </p>
        <p className="no-print">
          <Link to="/academico">{r.academicsLink}</Link>
        </p>
      </DocSection>

      {awards.length > 0 && (
        <DocSection id={ids.awards} index={section(ids.awards)} title={title(ids.awards)}>
          <ul className="aw-list">
            {awards.map(({ f, project }) => (
              <Card as="li" className="xp-card" key={f.project}>
                <h3>{project ? pick(project.name, lang) : f.project}</h3>
                <p className="xp-org">{pick(f.award!, lang)}</p>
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

  return <ResumeView content={realContent} />;
}

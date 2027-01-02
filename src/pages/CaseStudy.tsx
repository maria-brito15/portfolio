import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { land } from '../components/transition/openCase';
import { Active } from '../components/ui/Active';
import { glideTo } from '../components/ui/glideTo';
import { cases, type CaseStudy as Study } from '../content/cases';
import { films } from '../content/films';
import { work } from '../content/home';
import { featured, type Project } from '../content/projects';
import { problems } from '../content/problems';
import { study as copy } from '../content/projectsPage';
import { walkthroughs } from '../content/walkthroughs';
import { lastChange, online } from '../lib/online';
import { nameOf } from '../content/names';
import { routes, t } from '../lib/i18n';
import { alreadyShown } from '../lib/served';
import { useTitle } from '../lib/title';
import { gsap, useGSAP } from '../motion/gsap';
import { media, SplitText } from '../motion/stagecraft';
import { dur, stagger } from '../motion/tokens';
import { useInnerStage } from '../motion/useInnerStage';
import { useRefreshOnResize } from '../motion/useRefreshOnResize';
import { Architecture } from '../sections/case/Architecture';
import { Code } from '../sections/case/Code';
import { Discovery } from '../sections/case/Discovery';
import { Faq } from '../sections/case/Faq';
import { Next } from '../sections/case/Next';
import { Story, Takes } from '../sections/case/Story';
import { Walkthrough } from '../sections/case/Walkthrough';
import '../styles/shared.css';
import { NotFound } from './NotFound';
import './projects.css';
import './case.css';

function Hero({ project, study }: { project: Project; study: Study }) {
  const root = useRef<HTMLElement>(null);
  const cover = useRef<HTMLImageElement>(null);

  // If the visitor came through the cover, this picture is already on screen: take it over.
  useLayoutEffect(() => {
    land(cover.current);
  }, []);

  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        if (alreadyShown(root.current)) return;
        const split = SplitText.create('.case__title', { type: 'chars', mask: 'chars' });
        gsap.from(split.chars, {
          yPercent: 110,
          duration: dur.lg,
          ease: 'reveal',
          stagger: stagger.char * 1.5,
        });
        gsap.from('.case__hero :is(.case__kind, .case__line, .case__actions, .case__meta > div)', {
          y: 24,
          opacity: 0,
          duration: dur.md,
          delay: dur.sm,
          ease: 'reveal',
          stagger: stagger.line / 2,
          clearProps: 'all',
        });
        return () => {
          split.revert();
        };
      });
    },
    { scope: root },
  );

  const changed = lastChange(project.name);
  const meta = [
    { label: copy.role, value: t(study.role) },
    { label: copy.when, value: project.year },
    ...(changed ? [{ label: copy.changed, value: changed }] : []),
    { label: copy.team, value: t(study.team ?? copy.solo) },
  ];
  return (
    <header ref={root} className="case__hero">
      <img
        ref={cover}
        className="case__cover"
        src={`/images/work/${project.id}.webp`}
        alt={t(project.alt)}
        width={1600}
        height={1000}
        decoding="sync"
        fetchPriority="high"
      />
      <div className="case__shade" />
      <div className="inner__top" />
      <div className="case__intro">
        <nav className="case__trail mono" aria-label={t({ pt: 'Você está em', en: 'You are in' })}>
          <Link to={routes.projects}>{t({ pt: 'Projetos', en: 'Projects' })}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{nameOf(project.name)}</span>
        </nav>
        <h1 tabIndex={-1} className="case__title">
          {nameOf(project.name)}
        </h1>
        <p className="case__kind">
          {t(project.kind)}
          {project.active && <Active />}
        </p>
        <p className="case__line">{t(project.line)}</p>
        <div className="case__actions">
          {project.links
            ?.filter(({ href }) => online(href))
            .map(({ label, href }) => (
              <a key={href} href={href} className="pill" target="_blank" rel="noreferrer">
                {label} ↗
              </a>
            ))}
          {project.repo ? (
            <a href={project.repo} className="pill" target="_blank" rel="noreferrer">
              {t(work.code)} ↗
            </a>
          ) : (
            project.private && <span>{t(work.private)}</span>
          )}
        </div>
        <dl className="case__meta">
          {meta.map(({ label, value }) => (
            <div key={label.en}>
              <dt>{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="case__part" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <div>{children}</div>
    </section>
  );
}

/**
 * Two halves: the story in plain words, then the technical part.
 * The words stand still on purpose: only the story's frame and the diagram move, as they get built.
 */
function Page({ project, study, next }: { project: Project; study: Study; next: Project }) {
  useTitle(`${nameOf(project.name)}: ${t(project.title ?? project.kind)}`, t(project.line));
  const navigate = useNavigate();
  const film = films[project.id];
  const problem = problems[project.id];
  useRefreshOnResize();
  useInnerStage({
    left: project.color,
    right: '#9289DB',
    follow: project.color,
    level: 0.25,
    boards: 0,
  });
  return (
    <article className="case" style={{ '--scene': project.color }}>
      <Hero project={project} study={study} />
      <div className="case__body">
        {problem && (
          <section className="why" aria-labelledby="why">
            <h2 id="why" className="why__label mono">
              {t(walkthroughs[project.id]?.unreleased ? copy.willSolve : copy.solves)}
            </h2>
            <p className="why__problem">{t(problem.solves)}</p>
            <p className="case__text">
              {t(copy.because)} {t(problem.because)}.
            </p>
            <p className="case__text why__part">
              <strong>{t(copy.part)}</strong> {t(project.part)}
            </p>
          </section>
        )}
        <header className="case__half">
          <h2 id="plain">{t(copy.plain)}</h2>
          <p>{t(copy.plainNote)}</p>
          <a
            href="#technical"
            onClick={(e) => {
              if (glideTo('technical', navigate)) e.preventDefault();
            }}
          >
            {t(copy.skip)} ↓
          </a>
        </header>
        <Story project={project} />
        <Discovery id={project.id} />
        <Walkthrough project={project} />
        <Faq id={project.id} />
        <header className="case__half">
          <h2 id="technical">{t(copy.technical)}</h2>
          <p>{t(copy.technicalNote)}</p>
        </header>
        <Part id="summary" title={t(copy.summary)}>
          <p className="case__text">{t(study.summary)}</p>
          <ul className="chips case__stack" aria-label={t(copy.stack)}>
            {project.stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </Part>
        <Part id="constraints" title={t(copy.constraints)}>
          <ul className="case__checks">
            {study.constraints.map((text) => (
              <li key={text.en}>{t(text)}</li>
            ))}
          </ul>
        </Part>
        <section className="case__wide" aria-labelledby="architecture">
          <h3 id="architecture">{t(copy.architecture)}</h3>
          <Architecture project={project} />
        </section>
        <section className="case__wide" aria-labelledby="decisions">
          <h3 id="decisions">{t(copy.decisions)}</h3>
          <ol className="case__decisions">
            {study.decisions.map(({ what, instead, why }) => (
              <li key={what.en}>
                <h4>{t(what)}</h4>
                {instead && (
                  <p className="case__instead">
                    {t(copy.instead)} {t(instead)}
                  </p>
                )}
                <p>
                  <span className="sr-only">{t(copy.why)}: </span>
                  {t(why)}
                </p>
              </li>
            ))}
          </ol>
        </section>
        {film && (
          <Part id="log" title={t(copy.log)}>
            <Takes
              items={film.evolution.takes.map(({ when, tech }) => ({
                when: t(when),
                text: t(tech),
              }))}
            />
          </Part>
        )}
        {study.code && (
          <Part id="code" title={t(copy.code)}>
            <h4 className="case__snippet">{t(study.code.title)}</h4>
            <p className="case__text">{t(study.code.note)}</p>
            <Code code={study.code} />
          </Part>
        )}
        <Part id="results" title={t(copy.results)}>
          {study.results && (
            <dl className="case__results">
              {study.results.map(({ value, label }) => (
                <div key={label.en}>
                  <dt>{t(label)}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {study.status.map((text) => (
            <p key={text.en} className="case__text">
              {t(text)}
            </p>
          ))}
        </Part>
        {study.lessons.length > 0 && (
          <Part id="lessons" title={t(copy.lessons)}>
            <ul className="case__lessons">
              {study.lessons.map((text) => (
                <li key={text.en}>{t(text)}</li>
              ))}
            </ul>
          </Part>
        )}
      </div>
      <Next project={next} />
    </article>
  );
}

export function CaseStudy() {
  const { slug } = useParams();
  const at = featured.findIndex(({ id }) => id === slug);
  const project = featured[at];
  const next = featured[(at + 1) % featured.length];
  const study = project && cases[project.id];
  if (!project || !next || !study) return <NotFound />;
  return <Page key={project.id} project={project} study={study} next={next} />;
}

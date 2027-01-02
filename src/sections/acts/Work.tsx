import { PROJECT_COUNT } from '../../content/repertoire';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { flight, planes, planesReady, type Plane } from '../../canvas/acts';
import { openCase } from '../../components/transition/openCase';
import { Active } from '../../components/ui/Active';
import { work } from '../../content/home';
import { problems } from '../../content/problems';
import { featured, type Project } from '../../content/projects';
import { nameOf } from '../../content/names';
import { lang, routes, t } from '../../lib/i18n';
import { isHandheld, renderMode } from '../../lib/renderMode';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { Dots } from '../../components/ui/Deck';
import { ActHeading } from './ActHeading';

const src = (id: string) => `/images/work/${id}.webp`;

/** The home page shows the leading projects, purpose first; the others are on /projects. */
const leads = featured.filter(({ lead }) => lead);

function Card({ project, index }: { project: Project; index: number }) {
  const [plan, setPlan] = useState(false);
  const name = useRef<HTMLHeadingElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const plane = (el: Element) =>
    planes.get().find(({ img }) => img === el.querySelector('.work__set'));
  const aim = (e: React.PointerEvent) => {
    const target = plane(e.currentTarget);
    if (!target) return;
    const box = e.currentTarget.getBoundingClientRect();
    target.x = (e.clientX - box.left) / box.width;
    target.y = 1 - (e.clientY - box.top) / box.height;
  };
  const show = (el: Element, on: boolean) => {
    const target = plane(el);
    if (target) target.hover = on ? 1 : 0;
  };

  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    openCase(e, cover.current?.querySelector<HTMLImageElement>('.work__set'), navigate);
  };
  const to = `${routes.projects}/${project.id}`;
  const problem = problems[project.id];

  return (
    <article className="work__card" style={{ '--scene': project.color }}>
      <div
        ref={cover}
        className="work__cover"
        data-plan={plan || undefined}
        onPointerEnter={(e) => {
          aim(e);
          if (e.pointerType !== 'mouse') return;
          show(e.currentTarget, true);
          if (name.current && window.matchMedia(media.motion).matches)
            gsap.to(name.current, {
              duration: dur.md,
              scrambleText: { text: nameOf(project.name), chars: 'upperCase' },
              overwrite: true,
            });
        }}
        onPointerMove={aim}
        onPointerLeave={(e) => {
          show(e.currentTarget, plan);
        }}
      >
        <img
          className="work__set"
          src={src(project.id)}
          alt={t(project.alt)}
          width={1600}
          height={1000}
          loading="lazy"
        />
        <img
          className="work__plan"
          src={src(`${project.id}-blueprint${lang === 'pt' ? '-pt' : ''}`)}
          alt={t(project.plan)}
          width={1600}
          height={1000}
          loading="lazy"
        />
        {/* Pointer shortcut. Keyboards and screen readers get the named link below. */}
        <Link
          to={to}
          className="work__open"
          data-cursor="view"
          tabIndex={-1}
          aria-hidden="true"
          onClick={open}
        />
        <button
          type="button"
          className="work__flip mono"
          aria-pressed={plan}
          aria-label={`${nameOf(project.name)}: ${t(work.blueprint)}`}
          onClick={() => {
            setPlan(!plan);
            if (cover.current) show(cover.current, !plan);
          }}
        >
          {t(plan ? work.set : work.blueprint)}
        </button>
      </div>
      <div className="work__facts">
        <p className="mono">
          [{String(index + 1).padStart(2, '0')}] <span>{project.year}</span>
        </p>
        <h3 ref={name} className="work__name" aria-label={nameOf(project.name)}>
          {nameOf(project.name)}
        </h3>
        <p className="work__kind">
          {t(project.kind)}
          {project.active && <Active />}
        </p>
        {problem && (
          <p className="work__problem">
            <span className="mono">{t(work.problem)}</span> {t(problem.solves)}
          </p>
        )}
        <div className="work__tell">
          <p className="work__line">{t(project.line)}</p>
          <p className="work__part">
            <strong>{t(work.part)}</strong> {t(project.part)}
          </p>
          <ul className="chips">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="work__links">
          <Link to={to} className="work__link work__link--case" onClick={open}>
            {t(work.open)}
            <span className="sr-only">: {nameOf(project.name)}</span> →
          </Link>
          {project.links?.map(({ label, href }) => (
            <a key={href} className="work__link" href={href} target="_blank" rel="noreferrer">
              {label} ↗
            </a>
          ))}
          {project.repo ? (
            <a className="work__link" href={project.repo} target="_blank" rel="noreferrer">
              {t(work.code)}
              <span className="sr-only">: {nameOf(project.name)}</span> ↗
            </a>
          ) : (
            project.private && <p className="work__link work__link--off">{t(work.private)}</p>
          )}
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const mode = renderMode.use();
  const onCanvas = planesReady.use();
  useLightCue(root, {
    left: '#D97F9F',
    right: '#62A9CF',
    follow: '#9289DB',
    level: 0.4,
    boards: 0,
  });

  useGSAP(
    () => {
      const section = root.current;
      const rail = track.current;
      if (!section || !rail) return;
      const mm = gsap.matchMedia();

      mm.add(media.wide, () => {
        const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth);
        // The section is as tall as the track is long, so one wheel notch moves it by the same amount.
        const measure = () => {
          section.style.height = `${window.innerHeight + distance()}px`;
        };
        measure();
        ScrollTrigger.addEventListener('refreshInit', measure);
        const slide = gsap.to(rail, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        // Keyboard: tabbing to a card that is off to the side brings the page to it.
        const follow = (e: FocusEvent) => {
          const card = e.target instanceof Element && e.target.closest<HTMLElement>('.work__card');
          const trigger = slide.scrollTrigger;
          if (!card || !trigger || !(e.target as Element).matches(':focus-visible')) return;
          const x = card.offsetLeft + card.offsetWidth / 2 - window.innerWidth / 2;
          window.scrollTo(0, trigger.start + gsap.utils.clamp(0, distance(), x));
        };
        rail.addEventListener('focusin', follow);

        return () => {
          rail.removeEventListener('focusin', follow);
          ScrollTrigger.removeEventListener('refreshInit', measure);
          section.style.height = '';
        };
      });

      mm.add(media.narrow, () => {
        gsap.utils.toArray<HTMLElement>('.work__cover').forEach((cover) => {
          const scrollTrigger = { trigger: cover, start: 'top 82%', once: true };
          gsap.from(cover, {
            clipPath: 'inset(100% 0% 0% 0% round 10px)',
            duration: dur.lg,
            ease: 'assemble',
            clearProps: 'clipPath',
            scrollTrigger,
          });
          gsap.from(cover.querySelector('.work__set'), {
            scale: 1.2,
            duration: dur.xl,
            ease: 'reveal',
            scrollTrigger,
          });
        });
      });
    },
    { scope: root },
  );

  // Hand the covers to the canvas shortly before they come into view.
  useGSAP(
    () => {
      if (mode !== 'full' || isHandheld() || !window.matchMedia(media.wide).matches) return;
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 450%',
        once: true,
        onEnter: () => {
          const images = root.current?.querySelectorAll<HTMLImageElement>('.work__set') ?? [];
          planes.set(
            [...images].map((img, i): Plane => ({
              img,
              blueprint: src(`${leads[i]?.id ?? ''}-blueprint${lang === 'pt' ? '-pt' : ''}`),
              hover: 0,
              x: 0.5,
              y: 0.5,
            })),
          );
        },
      });
      return () => {
        // A cover on its way to a case study outlives this section; `openCase` cleans up after it.
        if (!flight.img) planes.set([]);
      };
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="work"
      className="work"
      data-canvas={onCanvas || undefined}
      aria-labelledby="work-title"
    >
      <div className="work__stage">
        <div ref={track} className="work__track">
          <ActHeading id="work-title" label={t(work.label)} title={t(work.title)} show="showman">
            <div className="work__note">
              <p>{t(work.note)}</p>
              <Link to={routes.projects} className="work__link">
                {t(work.others).replace('{n}', String(PROJECT_COUNT - leads.length))} →
              </Link>
            </div>
          </ActHeading>
          {/* One box only for the pocket edition, where the cards are swiped; elsewhere it adds nothing. */}
          <div ref={deck} className="work__cards">
            {leads.map((project, i) => (
              <Card key={project.id} project={project} index={i} />
            ))}
          </div>
          <Dots deck={deck} count={leads.length} />
        </div>
      </div>
    </section>
  );
}

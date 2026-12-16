import { useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { isFlying, openCase } from '../../components/transition/openCase';
import { study } from '../../content/projectsPage';
import type { Project } from '../../content/projects';
import { nameOf } from '../../content/names';
import { routes, t } from '../../lib/i18n';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';

/** Steps of real scrolling needed before the page may turn by itself. */
const DELIBERATE = 10;

/**
 * The next cover opens up while you keep scrolling, and turns the page once it fills the screen.
 * A jump to the bottom (End, find in page, restored position) never counts as scrolling.
 */
export function Next({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const to = `${routes.projects}/${project.id}`;

  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        let steps = 0;
        let turned = false;
        const tl = gsap.timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate: ({ progress, direction }: ScrollTrigger) => {
              if (progress === 0) steps = 0;
              else if (direction > 0) steps++;
              if (progress < 0.999 || steps < DELIBERATE || turned || isFlying()) return;
              turned = true;
              void navigate(to, { state: { seamless: true } });
            },
          },
        });
        tl.fromTo(
          '.next__cover',
          { clipPath: 'inset(14% 10% 14% 10% round 14px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
          0,
        );
        tl.fromTo('.next__ring circle:nth-of-type(2)', { drawSVG: '0%' }, { drawSVG: '100%' }, 0);
      });
    },
    { scope: root, dependencies: [to] },
  );

  return (
    <section ref={root} className="next" aria-labelledby="next-title">
      <div className="next__stage">
        <div className="next__cover">
          <img
            src={`/images/work/${project.id}.webp`}
            alt=""
            width={1600}
            height={1000}
            loading="lazy"
          />
        </div>
        <Link
          to={to}
          className="next__link"
          data-cursor="view"
          onClick={(e) => {
            openCase(e, root.current?.querySelector('img'), navigate);
          }}
        >
          <svg className="next__ring" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="28" />
            <circle cx="32" cy="32" r="28" transform="rotate(-90 32 32)" />
            <path d="M22 32h20M34 24l8 8-8 8" />
          </svg>
          <span>{t(study.next)}</span>
          <strong id="next-title">{nameOf(project.name)}</strong>
        </Link>
      </div>
    </section>
  );
}

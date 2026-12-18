import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { scroller } from '../../lib/scroller';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { Ticket } from '../../components/ui/Ticket';
import { Accent } from '../../components/ui/Accent';
import { hire as copy } from '../../content/hire';
import { profile } from '../../content/profile';
import { nameOf } from '../../content/names';
import { routes, t } from '../../lib/i18n';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';

type Reason = (typeof copy.reasons)[number];

function Proof({ reason, hidden }: { reason: Reason | undefined; hidden: boolean }) {
  if (!reason) return null;
  const { value, proof, project } = reason;
  return (
    <div id={`proof-${project.id}`} className="hire__proof" hidden={hidden}>
      <strong>{value}</strong>
      <p>{t(proof)}</p>
      <Link to={`${routes.projects}/${project.id}`} className="work__link">
        {t(copy.see)} {nameOf(project.name)} →
      </Link>
    </div>
  );
}

/** The closing argument: what a team looks for, and where to check that it is there. */
export function Hire() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  /** A reason that was clicked: the scroll glides there, and the ones on the way do not flash. */
  const heading = useRef<number | null>(null);
  useLightCue(root, {
    left: '#FF4F9E',
    right: '#FFC045',
    follow: '#EDE8DF',
    level: 0.4,
    boards: 0,
  });
  const [on, setOn] = useState(0);
  const current = useRef(0);
  const show = (i: number) => {
    current.current = i;
    setOn(i);
  };
  // Who drives the board: the scroll on most screens, a clock in the pocket edition, the reader
  // alone when motion is reduced.
  const [driver, setDriver] = useState<'scroll' | 'turn' | 'tap'>('tap');
  /** In the pocket edition: start the turns again from reason i (after a tap, say). */
  const restart = useRef<((i: number) => void) | null>(null);
  const count = copy.reasons.length;

  useGSAP(
    () => {
      gsap.matchMedia().add({ pocket: media.pocket, motion: media.motion }, ({ conditions }) => {
        const el = track.current;
        if (!el || !conditions?.motion) return;
        if (conditions.pocket) {
          // Pocket edition: no long held board. While it is on screen the reasons take turns, each
          // one's line filling up as its time runs out; a tap picks one and the turns go on from it.
          setDriver('turn');
          const fill = { value: 0 };
          let seen = false;
          const turn = gsap.to(fill, {
            value: 1,
            duration: 4,
            ease: 'none',
            paused: true,
            onUpdate: () => {
              el.style.setProperty('--fill', String(fill.value));
            },
            onComplete: () => {
              show((current.current + 1) % count);
              turn.restart();
            },
          });
          restart.current = (i: number) => {
            show(i);
            turn.restart();
            if (!seen) turn.pause();
          };
          const watch = new IntersectionObserver(
            ([entry]) => {
              seen = Boolean(entry?.isIntersecting);
              if (seen) turn.play();
              else turn.pause();
            },
            { threshold: 0.5 },
          );
          watch.observe(el);
          return () => {
            watch.disconnect();
            turn.kill();
            restart.current = null;
            el.style.removeProperty('--fill');
            setDriver('tap');
          };
        }
        setDriver('scroll');
        trigger.current = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: ({ progress }) => {
            const exact = progress * count;
            const i = Math.min(count - 1, Math.floor(exact));
            el.style.setProperty('--fill', String(i === count - 1 ? 1 : exact - i));
            if (heading.current !== null) {
              if (heading.current !== i) return;
              heading.current = null;
            }
            if (i !== current.current) show(i);
          },
        });
        return () => {
          trigger.current?.kill();
          trigger.current = null;
          setDriver('tap');
        };
      });
    },
    { scope: root },
  );

  /** With the scroll in charge, a click moves the page to that reason instead of fighting it. */
  const choose = (i: number) => {
    if (restart.current) {
      restart.current(i);
      return;
    }
    show(i);
    const st = trigger.current;
    if (!st) return;
    const top = st.start + ((st.end - st.start) * (i + 0.5)) / count;
    heading.current = i;
    window.setTimeout(() => {
      heading.current = null;
    }, 1500);
    if (scroller.lenis) scroller.lenis.scrollTo(top, { duration: 0.9 });
    else window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section ref={root} id="hire" className="hire" aria-labelledby="hire-title">
      <ActHeading id="hire-title" label={t(copy.label)} title={t(copy.title)} show="lalaland" />
      <div ref={track} className="hire__track" data-driver={driver} style={{ '--count': count }}>
        <div className="hire__pin">
          <div className="hire__board">
            <p className="hire__want">{t(copy.want)}</p>
            <p className="hire__hint mono">{t(copy.hint[driver])}</p>
            <ul>
              {copy.reasons.map(({ want, color, project }, i) => (
                <li
                  key={project.id}
                  data-on={i === on ? '' : undefined}
                  style={{ '--scene': color }}
                >
                  <button
                    type="button"
                    aria-expanded={i === on}
                    aria-controls={`proof-${project.id}`}
                    onClick={() => {
                      choose(i);
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse' && !trigger.current) show(i);
                    }}
                  >
                    <span className="hire__n mono" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="hire__words">
                      {t(want)}
                      <span className="hire__plus" aria-hidden="true" />
                    </span>
                  </button>
                  <Proof reason={copy.reasons[i]} hidden={i !== on} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="hire__close">
        <div>
          <p>
            <Accent>{t(copy.close)}</Accent>
          </p>
          <p className="hire__terms">
            <Ticket top={t(copy.ticket)} stub={<strong>★</strong>}>
              {t(copy.terms)}
            </Ticket>
          </p>
          <div className="hire__actions">
            <a href="#contact" className="services__cta">
              {t(copy.cta)}
            </a>
            <a href={profile.linkedin} className="work__link" target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={profile.github} className="work__link" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>
        <Link to={routes.about} className="hire__more">
          <img src="/images/duda-dots-560.webp" alt="" width={560} height={560} loading="lazy" />
          <span>
            <strong>{t(copy.more.ask)}</strong>
            {t(copy.more.text)}
            <span className="hire__go">{t(copy.more.link)} →</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

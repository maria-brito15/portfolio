import { useRef } from 'react';
import { Link } from 'react-router';
import { Ticket } from '../../components/ui/Ticket';
import { ensemble as copy } from '../../content/home';
import { PROJECT_COUNT, repertoire } from '../../content/repertoire';
import { routes, t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { Dots } from '../../components/ui/Deck';
import { ActHeading } from './ActHeading';

/** The rest of the company, one ticket per group. The full list has its own page. */
export function Ensemble() {
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLUListElement>(null);
  useLightCue(root, {
    left: '#35A7FF',
    right: '#FFC045',
    follow: '#FF4F9E',
    level: 0.15,
    boards: 0,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap.from('.cast__tickets li', {
          opacity: 0,
          y: 48,
          rotation: -4,
          duration: dur.lg,
          ease: 'reveal',
          stagger: stagger.line,
          clearProps: 'all',
          scrollTrigger: { trigger: '.cast__tickets', start: 'top 88%', once: true },
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="cast" aria-labelledby="ensemble-title">
      <ActHeading id="ensemble-title" label={t(copy.label)} title={t(copy.title)} show="heathers" />
      <p className="cast__note">{t(copy.note)}</p>
      <ul ref={deck} className="cast__tickets">
        {repertoire.map(({ id, title, color, pieces }) => (
          <li key={id}>
            <Link to={`${routes.projects}?type=${id}`} style={{ '--scene': color }}>
              <Ticket
                top={t(copy.admit)}
                stub={
                  <>
                    <strong>{pieces.length}</strong> {t(copy.pieces)}
                  </>
                }
              >
                {t(title)}
              </Ticket>
            </Link>
          </li>
        ))}
        <li>
          <Link to={routes.projects} style={{ '--scene': 'var(--color-bone)' }}>
            <Ticket
              top={t(copy.season)}
              stub={
                <>
                  <strong>{PROJECT_COUNT}</strong> {t(copy.pieces)}
                </>
              }
            >
              {t(copy.all)} →
            </Ticket>
          </Link>
        </li>
      </ul>
      <Dots deck={deck} count={repertoire.length + 1} />
    </section>
  );
}

import { useRef } from 'react';
import { Link } from 'react-router';
import { focus as copy } from '../../content/home';
import { routes, t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { Dots } from '../../components/ui/Deck';
import { ActHeading } from './ActHeading';

/** The four subjects this portfolio is really about, each with the project that shows it. */
export function Focus() {
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLUListElement>(null);
  useLightCue(root, {
    left: '#8A5CFF',
    right: '#FF4F9E',
    follow: '#FFC045',
    level: 0.35,
    boards: 0,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap.from('.focus__topic', {
          y: 48,
          opacity: 0,
          duration: dur.lg,
          ease: 'reveal',
          stagger: stagger.line,
          scrollTrigger: { trigger: '.focus__list', start: 'top 80%', once: true },
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="focus" aria-labelledby="focus-title">
      <ActHeading id="focus-title" label={t(copy.label)} title={t(copy.title)} show="hamilton" />
      <ul ref={deck} className="focus__list">
        {copy.topics.map(({ title, text, color, proof }) => (
          <li key={title.en} className="focus__topic" style={{ '--scene': color }}>
            <h3>{t(title)}</h3>
            <p>{t(text)}</p>
            <Link to={`${routes.projects}/${proof.id}`} className="work__link">
              {t(copy.see)} {proof.name} →
            </Link>
          </li>
        ))}
      </ul>
      <Dots deck={deck} count={copy.topics.length} />
    </section>
  );
}

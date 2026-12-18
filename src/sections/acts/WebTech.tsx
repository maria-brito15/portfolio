import { useRef } from 'react';
import { Link } from 'react-router';
import { Ticket } from '../../components/ui/Ticket';
import { webtech as copy } from '../../content/webtech';
import { routes, t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur, stagger } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { Dots } from '../../components/ui/Deck';
import { ActHeading } from './ActHeading';

/** The role of the moment gets a scene of its own, before the rest of the timeline. */
export function WebTech() {
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLUListElement>(null);
  useLightCue(root, {
    left: '#1FE08A',
    right: '#FF4F9E',
    follow: '#FFC045',
    level: 0.4,
    boards: 0,
  });
  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap.from('.now__roles > li', {
          opacity: 0,
          y: 40,
          duration: dur.lg,
          ease: 'reveal',
          stagger: stagger.line * 1.5,
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: '.now__roles', start: 'top 85%', once: true },
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="webtech" className="now" aria-labelledby="webtech-title">
      <ActHeading id="webtech-title" label={t(copy.label)} title={t(copy.title)}>
        <p className="now__place">{t(copy.place)}</p>
      </ActHeading>
      <div className="now__intro">
        <p>{t(copy.lead)}</p>
        <div style={{ '--scene': '#FFC045' }}>
          <Ticket
            top={t(copy.workshop.top)}
            stub={<strong data-year="">{copy.workshop.stub}</strong>}
          >
            {t(copy.workshop.name)}
          </Ticket>
        </div>
      </div>
      <ul ref={deck} className="now__roles">
        {copy.roles.map(({ name, text, color, projects }) => (
          <li key={name.en} style={{ '--scene': color }}>
            <h3>{t(name)}</h3>
            <p>{t(text)}</p>
            {projects && (
              <p className="now__links">
                {projects.map(({ id, name: project }) => (
                  <Link key={id} to={`${routes.projects}/${id}`} className="work__link">
                    {project} →
                  </Link>
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>
      <Dots deck={deck} count={copy.roles.length} />
      <div className="now__network">
        <div>
          <h3>{t(copy.around.title)}</h3>
          <ul className="chips">
            {copy.around.items.map((item) => (
              <li key={item.en}>{t(item)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{t(copy.figures.title)}</h3>
          <dl className="now__figures">
            {copy.figures.items.map(({ value, label }) => (
              <div key={value}>
                <dt>{t(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="now__source">
            <a href={copy.figures.url} className="work__link" target="_blank" rel="noreferrer">
              {t(copy.figures.link)} ↗
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

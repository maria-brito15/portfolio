import { useRef, useState } from 'react';
import { Link } from 'react-router';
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
  useLightCue(root, {
    left: '#FF4F9E',
    right: '#FFC045',
    follow: '#EDE8DF',
    level: 0.4,
    boards: 0,
  });
  const [on, setOn] = useState(0);
  return (
    <section ref={root} id="hire" className="hire" aria-labelledby="hire-title">
      <ActHeading id="hire-title" label={t(copy.label)} title={t(copy.title)} show="lalaland" />
      <div className="hire__board">
        <p className="hire__want">{t(copy.want)}</p>
        <ul>
          {copy.reasons.map(({ want, color, project }, i) => (
            <li key={project.id} data-on={i === on ? '' : undefined} style={{ '--scene': color }}>
              <button
                type="button"
                aria-expanded={i === on}
                aria-controls={`proof-${project.id}`}
                onClick={() => {
                  setOn(i);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setOn(i);
                }}
              >
                {t(want)}
              </button>
              <Proof reason={copy.reasons[i]} hidden={i !== on} />
            </li>
          ))}
        </ul>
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

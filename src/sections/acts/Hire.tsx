import { useRef } from 'react';
import { Link } from 'react-router';
import { hire as copy } from '../../content/hire';
import { nameOf } from '../../content/names';
import { profile } from '../../content/profile';
import { routes, t, type Text } from '../../lib/i18n';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';

interface Side {
  title: Text;
  points: { title: Text; text: Text; project?: { id: string; name: string } }[];
}

function Half({ kind, side }: { kind: 'yes' | 'no'; side: Side }) {
  return (
    <div className="hire__half" data-kind={kind}>
      <h3>{t(side.title)}</h3>
      <ul>
        {side.points.map(({ title, text, project }) => (
          <li key={title.en}>
            <h4>{t(title)}</h4>
            <p>{t(text)}</p>
            {project && (
              <Link to={`${routes.projects}/${project.id}`}>
                {t(copy.see)} {nameOf(project.name)} →
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Both sides, at once and in the open: the house lights are up, and nothing has to be clicked. */
export function Hire() {
  const root = useRef<HTMLElement>(null);
  useLightCue(root, {
    left: '#FF4F9E',
    right: '#FFC045',
    follow: '#EDE8DF',
    level: 0.4,
    boards: 0,
  });
  return (
    <section ref={root} id="hire" className="hire" aria-labelledby="hire-title">
      <ActHeading id="hire-title" label={t(copy.label)} title={t(copy.title)} show="lalaland">
        <p className="hire__intro">{t(copy.intro)}</p>
      </ActHeading>
      <div className="hire__sides">
        <Half kind="yes" side={copy.yes} />
        <Half kind="no" side={copy.no} />
      </div>
      <div className="hire__close">
        <div>
          <h3>{t(copy.want)}</h3>
          <p className="hire__terms">{t(copy.terms)}</p>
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

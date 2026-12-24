import { useRef, useState } from 'react';
import { films, type Scene } from '../../content/films';
import type { Project } from '../../content/projects';
import { study as copy } from '../../content/projectsPage';
import { t } from '../../lib/i18n';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';

/**
 * The project as a film in seven scenes. The frame beside them stays, and each scene
 * slides its own picture over the one before.
 */
export function Story({ project }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const film = films[project.id];

  useGSAP(
    () => {
      const starts = gsap.utils
        .toArray<HTMLElement>('.film__scene', root.current)
        .map((trigger) => ScrollTrigger.create({ trigger, start: 'top 65%' }));
      // The last scene that has begun. Read from the position, so a jump cannot skip one.
      const read = ({ scroll }: ScrollTrigger) => {
        setNow(Math.max(0, starts.filter(({ start }) => scroll() >= start).length - 1));
      };
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: read,
        onToggle: read,
        onRefresh: read,
      });
    },
    { scope: root },
  );

  if (!film) return null;
  const beats = Object.keys(copy.beats) as (keyof typeof copy.beats)[];
  const { steps } = film.product;
  const { takes } = film.evolution;
  return (
    <div ref={root} className="film">
      <div className="film__stage" aria-hidden="true">
        <div className="film__frame">
          {beats.map((beat, i) => (
            <img
              key={beat}
              data-on={i <= now ? '' : undefined}
              src={`/images/work/${project.id}-scene-${beat}.webp`}
              alt=""
              width={1600}
              height={1000}
              loading="lazy"
            />
          ))}
        </div>
        <p className="film__slate mono">
          <span>
            {t(copy.scene)} {now + 1}/{beats.length}
          </span>
          <span>{t(copy.beats[beats[now] ?? 'context'])}</span>
        </p>
      </div>
      <div className="film__script">
        {beats.map((beat, i) => {
          const scene: Scene = film[beat];
          return (
            <section key={beat} className="film__scene" aria-labelledby={`scene-${beat}`}>
              <h3 id={`scene-${beat}`}>
                <span className="film__beat mono">
                  {t(copy.scene)} {i + 1}: {t(copy.beats[beat])}{' '}
                </span>
                {t(scene.title)}
              </h3>
              {scene.text.map((text) => (
                <p key={text.en} className="case__text">
                  {t(text)}
                </p>
              ))}
              {beat === 'product' && (
                <ol className="film__steps">
                  {steps.map(({ name, text }) => (
                    <li key={name.en}>
                      <h4>{t(name)}</h4>
                      <p>{t(text)}</p>
                    </li>
                  ))}
                </ol>
              )}
              {beat === 'evolution' && (
                <Takes items={takes.map(({ when, text }) => ({ when: t(when), text: t(text) }))} />
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** The timeline, shared by both halves of the page. */
export function Takes({ items }: { items: { when: string; text: string }[] }) {
  return (
    <ol className="takes">
      {items.map(({ when, text }) => (
        <li key={when}>
          <strong className="mono">{when}</strong>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

import { useRef, useState } from 'react';
import { films, type Scene } from '../../content/films';
import type { Project } from '../../content/projects';
import { study as copy } from '../../content/projectsPage';
import { lang, t } from '../../lib/i18n';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';

/**
 * The project as a film in seven scenes. Beside them, one frame is built as the story advances:
 * an empty sheet, then the plan, then the finished cover. Without motion it is simply finished.
 */
export function Story({ project }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const film = films[project.id];

  useGSAP(
    () => {
      const scenes = gsap.utils.toArray<HTMLElement>('.film__scene', root.current);
      scenes.forEach((scene, i) => {
        ScrollTrigger.create({
          trigger: scene,
          start: 'top 65%',
          end: 'bottom 65%',
          onToggle: ({ isActive }) => {
            if (isActive) setNow(i);
          },
        });
      });
      gsap.matchMedia().add(media.motion, () => {
        const [, , reason, , product] = scenes;
        const wipe = (target: string, from?: HTMLElement, until?: HTMLElement) => {
          gsap.fromTo(
            target,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: {
                trigger: from,
                start: 'top 75%',
                endTrigger: until,
                end: 'top 75%',
                scrub: 0.4,
              },
            },
          );
        };
        wipe('.film__plan', reason, product);
        wipe('.film__cover', product, scenes[5]);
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
          <img
            className="film__plan"
            src={`/images/work/${project.id}-blueprint${lang === 'pt' ? '-pt' : ''}.webp`}
            alt=""
            width={1600}
            height={1000}
            loading="lazy"
          />
          <img
            className="film__cover"
            src={`/images/work/${project.id}.webp`}
            alt=""
            width={1600}
            height={1000}
            loading="lazy"
          />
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

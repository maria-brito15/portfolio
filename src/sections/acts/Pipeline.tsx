import { useRef } from 'react';
import { act } from '../../canvas/acts';
import { pipeline } from '../../content/home';
import { t } from '../../lib/i18n';
import { usePocket } from '../../lib/pocket';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';
import { stagePaths } from './stagePaths';

const { stages } = pipeline;

export function Pipeline() {
  const root = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  // Swiped on phones: a keyboard reaches it too, and moves it with the arrow keys.
  const pocket = usePocket();
  useLightCue(root, {
    left: '#FFC045',
    right: '#8A5CFF',
    follow: '#FFC045',
    level: 0.55,
    boards: 1,
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const last = stages.length - 1;
      /** The same scene changes for every screen; `at` places change i, `span` is how long it takes. */
      const scenes = (tl: gsap.core.Timeline, at: (i: number) => number, span: number) => {
        for (let i = 1; i <= last; i++) {
          const stage = stages[i];
          if (!stage) continue;
          tl.to(
            '.pipe__shared path',
            { morphSVG: stagePaths[stage.id] ?? '', stroke: stage.color, duration: span },
            at(i),
          );
          if (i === last)
            tl.to(
              '.pipe__return',
              { clipPath: 'inset(0% 0% 0% 0%)', duration: span * 0.8 },
              at(i) + span * 0.7,
            );
          tl.to('.pipe__progress', { scaleX: i / last, duration: span }, at(i));
          tl.to(
            `.pipe__nodes li:nth-child(${i + 1})`,
            { '--on': 1, duration: 0.1 },
            at(i) + span * 0.8,
          );
        }
      };
      const light = (i: number) => {
        const color = stages[i]?.color;
        if (color) act.left = act.follow = color;
      };

      mm.add({ pocket: media.pocket, motion: media.motion }, ({ conditions }) => {
        if (!conditions?.motion) return;
        if (conditions.pocket) {
          // Pocket edition: the scenes are swiped, and the drawing follows the finger.
          const deck = windowRef.current;
          if (!deck) return;
          const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
          scenes(tl, (i) => i - 1, 1);
          let scene = 0;
          const follow = () => {
            const room = deck.scrollWidth - deck.clientWidth;
            const progress = room > 0 ? deck.scrollLeft / room : 0;
            gsap.to(tl, { progress, duration: 0.35, ease: 'power2.out', overwrite: true });
            const next = Math.round(progress * last);
            if (next !== scene) light((scene = next));
          };
          deck.addEventListener('scroll', follow, { passive: true });
          return () => {
            deck.removeEventListener('scroll', follow);
          };
        }
        // Everywhere else the section holds still while the page scroll walks through the scenes.
        let scene = -1;
        const tl = gsap.timeline({
          defaults: { ease: 'assemble' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
            onUpdate: ({ progress, isActive }) => {
              const next = Math.round(progress * last);
              if (!isActive || next === scene) return;
              light((scene = next));
            },
            onToggle: ({ isActive }) => {
              if (!isActive) scene = -1;
            },
          },
        });
        // Each scene holds for a moment before the next one takes its place.
        for (let i = 1; i <= last; i++)
          tl.to('.pipe__track', { xPercent: (-100 / stages.length) * i, duration: 0.5 }, i - 0.75);
        scenes(tl, (i) => i - 0.75, 0.5);
        tl.to({}, { duration: 0.35 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how" className="pipe" aria-labelledby="pipeline-title">
      <div className="pipe__stage">
        <ActHeading
          id="pipeline-title"
          label={t(pipeline.label)}
          title={t(pipeline.title)}
          show="wicked"
        />
        <svg className="pipe__shared" viewBox="0 0 400 400" aria-hidden="true">
          <path d={stagePaths.spec} stroke={stages[0]?.color} />
        </svg>
        <div ref={windowRef} className="pipe__window" tabIndex={pocket ? 0 : undefined}>
          <ol className="pipe__track">
            {stages.map((stage, i) => (
              <li key={stage.id} className="pipe__scene" style={{ '--scene': stage.color }}>
                <svg className="pipe__own" viewBox="0 0 400 400" aria-hidden="true">
                  <path d={stagePaths[stage.id]} stroke={stage.color} />
                </svg>
                <div>
                  <p className="mono" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}
                  </p>
                  <h3 className="pipe__name" data-long={t(stage.name).length > 12 || undefined}>
                    {t(stage.name)}
                  </h3>
                  <p className="pipe__text">{t(stage.text)}</p>
                  <ul className="chips">
                    {stage.tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="pipe__swipe mono" aria-hidden="true">
          {t(pipeline.swipe)}
        </p>
        <div className="pipe__rail mono" aria-hidden="true">
          {/* From the last scene back to the first. */}
          <span className="pipe__return" />
          <span className="pipe__line">
            <span className="pipe__progress" />
          </span>
          <ol className="pipe__nodes">
            {stages.map(({ id, name, short, color }, i) => (
              <li key={id} style={{ '--scene': color, '--on': i === 0 ? 1 : 0 }}>
                {t(short ?? name)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

import { useRef } from 'react';
import { act } from '../../canvas/acts';
import { pipeline } from '../../content/home';
import { t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';
import { stagePaths } from './stagePaths';

const { stages } = pipeline;

export function Pipeline() {
  const root = useRef<HTMLElement>(null);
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
      mm.add(media.wide, () => {
        const last = stages.length - 1;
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
              const color = stages[next]?.color;
              if (!isActive || !color || next === scene) return;
              scene = next;
              act.left = act.follow = color;
            },
            onToggle: ({ isActive }) => {
              if (!isActive) scene = -1;
            },
          },
        });
        // Each scene holds for a moment before the next one takes its place.
        for (let i = 1; i <= last; i++) {
          const stage = stages[i];
          if (!stage) continue;
          const at = i - 0.75;
          tl.to('.pipe__track', { xPercent: (-100 / stages.length) * i, duration: 0.5 }, at);
          tl.to(
            '.pipe__shared path',
            { morphSVG: stagePaths[stage.id] ?? '', stroke: stage.color, duration: 0.5 },
            at,
          );
          if (i === last)
            tl.to('.pipe__return', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4 }, at + 0.35);
          tl.to('.pipe__progress', { scaleX: i / last, duration: 0.5 }, at);
          tl.to(`.pipe__nodes li:nth-child(${i + 1})`, { '--on': 1, duration: 0.1 }, at + 0.4);
        }
        tl.to({}, { duration: 0.35 });
      });
      mm.add(media.narrow, () => {
        gsap.utils.toArray<SVGPathElement>('.pipe__own path').forEach((path, i) => {
          const previous = stages[i - 1];
          const scrollTrigger = { trigger: path, start: 'top 75%', once: true };
          if (previous)
            gsap.from(path, {
              morphSVG: stagePaths[previous.id] ?? '',
              stroke: previous.color,
              duration: dur.xl,
              ease: 'assemble',
              scrollTrigger,
            });
          else gsap.from(path, { drawSVG: 0, duration: dur.xl, ease: 'assemble', scrollTrigger });
        });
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
        <div className="pipe__window">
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

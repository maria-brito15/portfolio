import { useEffect, useRef, useState } from 'react';
import { experience } from '../../content/experience';
import { timeline } from '../../content/home';
import { t } from '../../lib/i18n';
import { gsap, ScrollTrigger, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';
import { dur } from '../../motion/tokens';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';

const WIDTH = 64;
const NODE_X = WIDTH / 2;

/** A rope that swings from one entry to the next, passing exactly through every node. */
function rope(nodes: number[], height: number) {
  const stops = [...nodes, height];
  return stops.slice(1).reduce(
    (d, y, i) => {
      const from = stops[i] ?? 0;
      const bend = NODE_X + (i % 2 ? -1 : 1) * 26;
      return `${d} C${bend} ${from + (y - from) / 3} ${bend} ${y - (y - from) / 3} ${NODE_X} ${y}`;
    },
    `M${NODE_X} ${nodes[0] ?? 0}`,
  );
}

export function Timeline() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState({ nodes: [] as number[], height: 0 });
  useLightCue(root, {
    left: '#8A5CFF',
    right: '#FFC045',
    follow: '#FF4F9E',
    level: 0.25,
    boards: 0,
  });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const resize = new ResizeObserver(() => {
      const nodes = [...el.querySelectorAll<HTMLElement>('.time__entry')].map(
        (entry) => entry.offsetTop + 14,
      );
      setShape({ nodes, height: el.offsetHeight });
    });
    resize.observe(el);
    return () => {
      resize.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      if (!shape.height) return;
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        const line = '62%';
        gsap.from('.time__rope', {
          drawSVG: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: list.current,
            start: `top ${line}`,
            end: `bottom ${line}`,
            scrub: true,
          },
        });
        const entries = gsap.utils.toArray<HTMLElement>('.time__entry');
        const nodes = gsap.utils.toArray<SVGCircleElement>('.time__node');
        entries.forEach((entry, i) => {
          const node = nodes[i];
          const tl = gsap.timeline({ paused: true });
          tl.from(entry, { opacity: 0, x: 24, duration: dur.md, ease: 'reveal' });
          if (node) {
            tl.from(
              node,
              { scale: 0, transformOrigin: '50% 50%', duration: dur.sm, ease: 'snap' },
              0,
            );
            tl.fromTo(
              node.nextElementSibling,
              { scale: 1, opacity: 0.9, transformOrigin: '50% 50%' },
              {
                scale: 4,
                opacity: 0,
                duration: dur.lg,
                ease: 'power2.out',
                immediateRender: false,
              },
              0,
            );
          }
          ScrollTrigger.create({
            trigger: entry,
            start: `top+=14 ${line}`,
            once: true,
            onEnter: () => tl.play(),
          });
        });
      });
    },
    { scope: root, dependencies: [shape], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="experience" className="time" aria-labelledby="timeline-title">
      <ActHeading
        id="timeline-title"
        label={t(timeline.label)}
        title={t(timeline.title)}
        show="epic"
      />
      <div ref={list} className="time__list">
        <svg
          className="time__svg"
          width={WIDTH}
          height={shape.height}
          viewBox={`0 0 ${WIDTH} ${shape.height}`}
          aria-hidden="true"
        >
          {shape.height > 0 && <path className="time__rope" d={rope(shape.nodes, shape.height)} />}
          {shape.nodes.map((y) => (
            <g key={y}>
              <circle className="time__node" cx={NODE_X} cy={y} r={7} />
              <circle className="time__pulse" cx={NODE_X} cy={y} r={7} />
            </g>
          ))}
        </svg>
        <ol>
          {experience.map((item) => (
            <li key={item.id} className="time__entry">
              <p className="mono">{t(item.period)}</p>
              <h3 className="time__org">{t(item.title)}</h3>
              <p className="time__role">{t(item.place)}</p>
              {item.points.length > 1 ? (
                <ul className="time__points">
                  {item.points.map((point) => (
                    <li key={point.en}>{t(point)}</li>
                  ))}
                </ul>
              ) : (
                item.points.map((point) => (
                  <p key={point.en} className="time__point">
                    {t(point)}
                  </p>
                ))
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import { useRef, useState } from 'react';
import { BOX, diagrams, edgePath, word } from '../../content/diagrams';
import { study } from '../../content/projectsPage';
import type { Project } from '../../content/projects';
import { lang, t } from '../../lib/i18n';
import { gsap, useGSAP } from '../../motion/scroll';
import { media } from '../../motion/stagecraft';

/** Where an edge ends, read from its path: the last x and the last y. */
function endOf(path: string) {
  const [, , y0 = '0'] = /^M(\S+) ([\d.]+)/.exec(path) ?? [];
  const x = [...path.matchAll(/H([\d.]+)/g)].at(-1)?.[1] ?? /^M([\d.]+)/.exec(path)?.[1] ?? '0';
  const y = [...path.matchAll(/V([\d.]+)/g)].at(-1)?.[1] ?? y0;
  return { x: Number(x), y: Number(y) };
}

/** The system as a drawing: boxes assemble, then the connections are drawn as you scroll. */
export function Architecture({ project }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState<string | null>(null);
  const diagram = diagrams[project.id];

  useGSAP(
    () => {
      // Where the drawing is wider than the screen, open it on the main box, not on an empty corner.
      const scroller = root.current?.querySelector('.arch__scroll');
      const hub = root.current?.querySelector('[data-accent]');
      if (scroller && hub) {
        const { left, width } = hub.getBoundingClientRect();
        scroller.scrollLeft +=
          left + width / 2 - scroller.getBoundingClientRect().left - scroller.clientWidth / 2;
      }
      gsap.matchMedia().add(media.motion, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.arch__scroll',
            start: 'top 80%',
            end: 'bottom 75%',
            scrub: 0.4,
          },
        });
        tl.from('.arch__box', {
          opacity: 0,
          y: 60,
          scale: 0.9,
          transformOrigin: '50% 50%',
          ease: 'power2.out',
          duration: 0.5,
          stagger: 0.12,
        });
        tl.from(
          '.arch__edge path',
          { drawSVG: 0, ease: 'none', duration: 0.5, stagger: 0.12 },
          0.5,
        );
        tl.from(
          '.arch__edge circle',
          { scale: 0, transformOrigin: '50% 50%', duration: 0.1, stagger: 0.12 },
          0.95,
        );
      });
    },
    { scope: root },
  );

  if (!diagram) return null;
  const { boxes, edges } = diagram;
  const active = boxes.find(({ id }) => id === lit);
  const near = new Set(edges.filter((edge) => lit && edge.includes(lit)).flat());
  const top = Math.min(...boxes.map(({ y }) => y)) - 30;
  const bottom = Math.max(...boxes.map(({ y }) => y)) + BOX + 30;

  return (
    <div ref={root} className="arch">
      <div className="arch__scroll" tabIndex={0} role="group" aria-label={t(study.scroll)}>
        <div className="arch__sheet">
          <svg
            viewBox={`40 ${top} 1540 ${bottom - top}`}
            role="img"
            aria-label={t(project.plan)}
            data-lit={lit ?? undefined}
          >
            {edges.map((edge) => {
              const d = edgePath(boxes, edge);
              const end = endOf(d);
              return (
                <g
                  key={edge.join()}
                  className="arch__edge"
                  data-on={lit && edge.includes(lit) ? '' : undefined}
                >
                  <path d={d} />
                  <circle cx={end.x} cy={end.y} r={7} />
                </g>
              );
            })}
            {boxes.map(({ id, x, y, w, label, note, accent }) => (
              <g
                key={id}
                className="arch__box"
                data-accent={accent || undefined}
                data-on={near.has(id) || lit === id ? '' : undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setLit(id);
                }}
                onPointerLeave={() => {
                  setLit(null);
                }}
              >
                <rect x={x} y={y} width={w} height={BOX} rx={6} />
                <text x={x + 22} y={y + 54}>
                  {word(label, lang)}
                </text>
                <text className="arch__note" x={x + 22} y={y + 90}>
                  {word(note, lang)}
                </text>
              </g>
            ))}
          </svg>
          {active && (
            <p
              className="arch__tip"
              aria-hidden="true"
              style={{
                left: `${((active.x + active.w / 2 - 40) / 1540) * 100}%`,
                top: `${((active.y + BOX - top) / (bottom - top)) * 100}%`,
              }}
            >
              {t(active.role)}
            </p>
          )}
        </div>
      </div>
      <p className="arch__hint" aria-hidden="true">
        ↔ {t(study.drag)}
      </p>
      <details className="arch__parts">
        <summary>{t(study.parts)}</summary>
        <dl>
          {boxes.map(({ id, label, role }) => (
            <div key={id}>
              <dt>{word(label, lang)}</dt>
              <dd>{t(role)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

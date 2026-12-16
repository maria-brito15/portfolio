import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { skills as copy } from '../../content/home';
import { projectsUsing, skillGroups, skillProjects } from '../../content/skills';
import { nameOf } from '../../content/names';
import { t } from '../../lib/i18n';
import { prefersReducedMotion } from '../../lib/renderMode';
import { ScrollTrigger } from '../../motion/scroll';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';
import { buildGraph, createSimulation, roomFor, scatter, tidy, type GraphNode } from './skillGraph';

const NARROW = '(max-width: 899px)';

function SkillTable() {
  return (
    <table className="skills__table">
      <caption className="sr-only">{t(copy.label)}</caption>
      <thead>
        <tr className="mono">
          <th scope="col">{t(copy.skill)}</th>
          <th scope="col">{t(copy.usedIn)}</th>
        </tr>
      </thead>
      {skillGroups.map((group) => (
        <tbody key={group.id}>
          <tr>
            <th
              colSpan={2}
              scope="colgroup"
              className="skills__group"
              style={{ color: group.color }}
            >
              {t(group.title)}
            </th>
          </tr>
          {group.skills.map((skill) => (
            <tr key={skill}>
              <th scope="row">{skill}</th>
              <td>{projectsUsing(skill).map(nameOf).join(', ') || t(copy.none)}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

/** Real label widths, so every word fits inside its pill in any language. */
function labelWidth() {
  const pen = document.createElement('canvas').getContext('2d');
  if (!pen) return undefined;
  pen.font = `500 16px ${getComputedStyle(document.body).fontFamily}`;
  return (text: string) => pen.measureText(text).width;
}

/** Pointer-only view of the same data as the table, so it is hidden from assistive technology. */
function Graph() {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const graph = useMemo(() => buildGraph(labelWidth()), []);
  const [active, setActive] = useState<string | null>(null);
  const pinned = useRef<string | null>(null);
  const simulation = useRef<ReturnType<typeof createSimulation> | null>(null);

  useEffect(() => {
    const frame = box.current;
    const root = svg.current;
    if (!frame || !root) return;
    const { nodes, links } = graph;
    const groups = [...root.querySelectorAll<SVGGElement>('.graph__node')];
    const lines = [...root.querySelectorAll<SVGLineElement>('line')];
    const draw = () => {
      if (simulation.current) tidy(simulation.current);
      groups.forEach((el, i) => {
        const node = nodes[i];
        if (node) el.setAttribute('transform', `translate(${node.x ?? 0} ${node.y ?? 0})`);
      });
      lines.forEach((el, i) => {
        const link = links[i];
        if (!link) return;
        el.setAttribute('x1', String(link.source.x));
        el.setAttribute('y1', String(link.source.y));
        el.setAttribute('x2', String(link.target.x));
        el.setAttribute('y2', String(link.target.y));
      });
    };

    let visible = false;
    let assembled = false;
    let lastWidth = 0;
    let lastHeight = 0;
    const still = prefersReducedMotion();
    const start = () => {
      const sim = simulation.current;
      if (!sim) return;
      if (still) {
        sim.tick(300);
        draw();
      } else if (visible) sim.alpha(assembled ? 0.3 : 1).restart();
    };
    const resize = new ResizeObserver(() => {
      const { width } = frame.getBoundingClientRect();
      if (!width || width === lastWidth) return;
      // A narrow column gets a taller drawing, so the labels never pile up.
      const height = Math.max(Math.min(832, window.innerHeight * 0.88), roomFor(nodes, width));
      frame.style.height = `${height}px`;
      ScrollTrigger.refresh(true);
      simulation.current?.stop();
      if (!assembled) scatter(nodes, width, height);
      // Everything keeps its place in proportion, then settles into the new size.
      else
        for (const node of nodes) {
          node.x = (node.x ?? 0) * (width / lastWidth);
          node.y = (node.y ?? 0) * (height / lastHeight);
        }
      lastWidth = width;
      lastHeight = height;
      simulation.current = createSimulation(graph, width, height).on('tick', draw);
      draw();
      start();
    });
    resize.observe(frame);
    // It assembles in front of the visitor, and does no work while off screen.
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) {
          start();
          assembled = true;
        } else simulation.current?.stop();
      },
      { threshold: 0.1 },
    );
    watch.observe(frame);
    return () => {
      resize.disconnect();
      watch.disconnect();
      simulation.current?.stop();
    };
  }, [graph]);

  const drag = (node: GraphNode) => (e: React.PointerEvent<SVGGElement>) => {
    const sim = simulation.current;
    if (e.pointerType === 'touch' || !sim || prefersReducedMotion()) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    let last = { x: e.clientX, y: e.clientY };
    const speed = { x: 0, y: 0 };
    const move = (next: PointerEvent) => {
      speed.x = next.clientX - last.x;
      speed.y = next.clientY - last.y;
      last = { x: next.clientX, y: next.clientY };
      node.fx = (node.x ?? 0) + speed.x;
      node.fy = (node.y ?? 0) + speed.y;
      node.x = node.fx;
      node.y = node.fy;
      if (sim.alpha() < 0.2) sim.alphaTarget(0.25).restart();
    };
    const drop = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', drop);
      el.removeEventListener('pointercancel', drop);
      node.fx = node.fy = null;
      // Let go with the speed of the hand.
      node.vx = speed.x * 2;
      node.vy = speed.y * 2;
      sim.alphaTarget(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  };

  const lit = useMemo(() => {
    if (!active) return null;
    const related = skillProjects[active] ?? projectsUsing(active);
    return new Set([active, ...related]);
  }, [active]);
  const hasProof = lit !== null && lit.size > 1;

  return (
    <div className="graph" aria-hidden="true">
      <div ref={box} className="graph__box">
        <svg
          ref={svg}
          data-lit={lit ? true : undefined}
          onPointerLeave={() => {
            setActive(pinned.current);
          }}
          onClick={(e) => {
            if (e.target !== svg.current) return;
            pinned.current = null;
            setActive(null);
          }}
        >
          {graph.links.map(({ source, target, color }) => (
            <line
              key={`${source.id}/${target.id}`}
              stroke={color}
              data-on={(lit && (active === source.id || active === target.id)) || undefined}
            />
          ))}
          {graph.nodes.map((node) => (
            <g
              key={nameOf(node.id)}
              className={`graph__node graph__node--${node.kind}`}
              data-on={lit?.has(node.id) ? true : undefined}
              data-cursor="link"
              style={{ '--scene': node.color }}
              onPointerEnter={() => {
                setActive(node.id);
              }}
              onPointerDown={drag(node)}
              onClick={() => {
                pinned.current = pinned.current === node.id ? null : node.id;
                setActive(node.id);
              }}
            >
              <rect
                x={-node.w / 2}
                y={-node.h / 2}
                width={node.w}
                height={node.h}
                rx={node.h / 2}
              />
              <text textAnchor="middle" dominantBaseline="central">
                {nameOf(node.id)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="graph__proof">
        {active && (
          <>
            <strong>{nameOf(active)}</strong>{' '}
            {hasProof ? [...lit].slice(1).map(nameOf).join(', ') : t(copy.none)}
          </>
        )}
      </p>
    </div>
  );
}

export function Skills() {
  const root = useRef<HTMLElement>(null);
  // Fifty labels do not fit a phone: the list is the better first view there.
  // It follows the window until the visitor picks one.
  const [choice, setView] = useState<'graph' | 'list' | null>(null);
  const narrow = useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(NARROW);
      query.addEventListener('change', changed);
      return () => {
        query.removeEventListener('change', changed);
      };
    },
    () => window.matchMedia(NARROW).matches,
  );
  const view = choice ?? (narrow ? 'list' : 'graph');
  useLightCue(root, {
    left: '#1FE08A',
    right: '#FF4F9E',
    follow: '#35A7FF',
    level: 0.25,
    boards: 0,
  });

  return (
    <section ref={root} id="skills" className="skills" aria-labelledby="skills-title">
      <div className="skills__top">
        <ActHeading id="skills-title" label={t(copy.label)} title={t(copy.title)} show="woods" />
        <div className="skills__intro">
          {view === 'graph' && <p>{t(copy.body)}</p>}
          <div className="toggle mono">
            {(['graph', 'list'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => {
                  setView(option);
                }}
              >
                {t(copy[option])}
              </button>
            ))}
          </div>
        </div>
      </div>
      {view === 'graph' && <Graph />}
      <div className={view === 'graph' ? 'sr-only' : undefined}>
        <SkillTable />
      </div>
    </section>
  );
}

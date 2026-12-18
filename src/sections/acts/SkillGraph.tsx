import { usePocket } from '../../lib/pocket';
import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { skills as copy } from '../../content/home';
import { projectsUsing, skillGroups } from '../../content/skills';
import { nameOf } from '../../content/names';
import { t } from '../../lib/i18n';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';
import { graphLinks, graphProjects, relatedTo, wire, type Box } from './skillGraph';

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

/** The same list for narrow screens, folded by group. */
function SkillFolds() {
  return (
    <div className="skills__folds">
      {skillGroups.map((group, i) => (
        <details key={group.id} name="skills" open={i === 0}>
          <summary style={{ color: group.color }}>{t(group.title)}</summary>
          <dl>
            {group.skills.map((skill) => (
              <div key={skill}>
                <dt>{skill}</dt>
                <dd>{projectsUsing(skill).map(nameOf).join(', ') || t(copy.none)}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </div>
  );
}

const LEFT = new Set(['languages', 'frontend', 'ai']);

interface Wire {
  key: string;
  project: string;
  skill: string;
  d: string;
  color: string;
}

function Chip({
  id,
  kind,
  lit,
  onPick,
}: {
  id: string;
  kind: 'skill' | 'project';
  lit: Set<string> | null;
  onPick: (id: string, how: 'hover' | 'tap') => void;
}) {
  return (
    <span
      className={`graph__chip graph__chip--${kind}`}
      data-id={id}
      data-on={lit?.has(id) ? '' : undefined}
      data-cursor="link"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') onPick(id, 'hover');
      }}
      onClick={() => {
        onPick(id, 'tap');
      }}
    >
      {nameOf(id)}
    </span>
  );
}

/**
 * Projects down the middle, skills on both sides, a line for every use. The chips are laid out by
 * the browser, so nothing can overlap at any width; the lines are measured from where they landed.
 * Pointer-only view of the same data as the table, so it is hidden from assistive technology.
 */
function Graph() {
  const box = useRef<HTMLDivElement>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [active, setActive] = useState<string | null>(null);
  const pinned = useRef<string | null>(null);

  useLayoutEffect(() => {
    const frame = box.current;
    if (!frame) return;
    const measure = () => {
      const origin = frame.getBoundingClientRect();
      const boxes = new Map<string, Box>();
      for (const el of frame.querySelectorAll<HTMLElement>('[data-id]')) {
        const r = el.getBoundingClientRect();
        boxes.set(`${el.classList.contains('graph__chip--project') ? 'p' : 's'}:${el.dataset.id}`, {
          left: r.left - origin.left,
          top: r.top - origin.top,
          right: r.right - origin.left,
          bottom: r.bottom - origin.top,
        });
      }
      setSize({ width: origin.width, height: origin.height });
      setWires(
        graphLinks.flatMap(({ project, skill, color }) => {
          const from = boxes.get(`p:${project}`);
          const to = boxes.get(`s:${skill}`);
          return from && to
            ? [{ key: `${project}/${skill}`, project, skill, d: wire(from, to), color }]
            : [];
        }),
      );
    };
    measure();
    let frameId = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(measure);
    });
    resize.observe(frame);
    void document.fonts.ready.then(measure);
    return () => {
      cancelAnimationFrame(frameId);
      resize.disconnect();
    };
  }, []);

  const pick = (id: string, how: 'hover' | 'tap') => {
    if (how === 'tap') pinned.current = pinned.current === id ? null : id;
    setActive(how === 'tap' ? pinned.current : id);
  };
  const lit = useMemo(() => (active ? relatedTo(active) : null), [active]);
  const related = lit ? [...lit].filter((id) => id !== active) : [];

  return (
    <div className="graph" aria-hidden="true">
      <div
        ref={box}
        className="graph__box"
        data-lit={lit ? '' : undefined}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setActive(pinned.current);
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('[data-id]')) return;
          pinned.current = null;
          setActive(null);
        }}
      >
        <svg
          className="graph__wires"
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
        >
          {wires.map(({ key, project, skill, d, color }) => (
            <path
              key={key}
              d={d}
              stroke={color}
              data-on={active === project || active === skill ? '' : undefined}
            />
          ))}
        </svg>
        {[false, true].map((right) => {
          const groups = skillGroups.filter(({ id }) => LEFT.has(id) !== right);
          const side = (
            <div key={right ? 'right' : 'left'} className="graph__side">
              {groups.map((group) => (
                <div key={group.id} className="graph__group" style={{ '--scene': group.color }}>
                  <p className="graph__title mono">{t(group.title)}</p>
                  <div className="graph__chips">
                    {group.skills.map((skill) => (
                      <Chip key={skill} id={skill} kind="skill" lit={lit} onPick={pick} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
          if (right) return side;
          return [
            side,
            <div key="projects" className="graph__projects">
              <p className="graph__title mono">{t(copy.projects)}</p>
              <div className="graph__chips">
                {graphProjects.map((project) => (
                  <Chip key={project} id={project} kind="project" lit={lit} onPick={pick} />
                ))}
              </div>
            </div>,
          ];
        })}
      </div>
      <p className="graph__proof">
        {active ? (
          <>
            <strong>{nameOf(active)}</strong>
            {related.length ? related.map(nameOf).join(', ') : t(copy.none)}
          </>
        ) : (
          t(copy.hint)
        )}
      </p>
    </div>
  );
}

export function Skills() {
  const root = useRef<HTMLElement>(null);
  // The graph fits every width; the folded list is the alternative on narrow screens.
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
  // The pocket edition opens on the folded list, one group at a time; the graph is a tap away.
  const pocket = usePocket();
  const view = choice ?? (pocket ? 'list' : 'graph');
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
        {narrow && view === 'list' ? <SkillFolds /> : <SkillTable />}
      </div>
    </section>
  );
}

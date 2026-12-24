import { usePocket } from '../../lib/pocket';
import { useRef, useState, useSyncExternalStore } from 'react';
import { skills as copy } from '../../content/home';
import { projectsUsing, skillGroups } from '../../content/skills';
import { nameOf } from '../../content/names';
import { t } from '../../lib/i18n';
import { useLightCue } from '../../motion/useLightCue';
import { ActHeading } from './ActHeading';
import { GraphView, HashView, HeapView, TrieView } from './Structures';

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

const views = { graph: GraphView, heap: HeapView, trie: TrieView, hash: HashView };
type View = keyof typeof views | 'list';

/** Act IV: the skills inside working data structures, and as a plain list for a quick read. */
export function Skills() {
  const root = useRef<HTMLElement>(null);
  const [choice, setView] = useState<View | null>(null);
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
  // The graph asks for room, so the pocket edition opens on the heap.
  const pocket = usePocket();
  const view = choice ?? (pocket ? 'heap' : 'graph');
  const Drawing = view === 'list' ? null : views[view];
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
        <p className="skills__intro">{t(copy.body)}</p>
      </div>
      <div className="toggle skills__toggle mono" role="group" aria-label={t(copy.views)}>
        {(['graph', 'heap', 'trie', 'hash', 'list'] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            onClick={() => {
              setView(option);
            }}
          >
            {t(option === 'list' ? copy.list : copy[option].name)}
          </button>
        ))}
      </div>
      {Drawing && <Drawing />}
      <div className={Drawing ? 'sr-only' : undefined}>
        {narrow && !Drawing ? <SkillFolds /> : <SkillTable />}
      </div>
      <p className="skills__more">
        <a href={copy.more.url} target="_blank" rel="noreferrer">
          {`${t(copy.more)}\u00a0↗`}
        </a>
      </p>
    </section>
  );
}

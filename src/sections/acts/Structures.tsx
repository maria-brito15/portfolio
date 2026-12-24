import { useMemo, useState, type PointerEvent, type ReactNode } from 'react';
import { skills as copy } from '../../content/home';
import { nameOf } from '../../content/names';
import { projectsUsing, skillGroups } from '../../content/skills';
import { t, type Text } from '../../lib/i18n';
import { layOut, RING } from './ring';
import { graphLinks, graphProjects } from './skillGraph';
import {
  bucketOf,
  BUCKETS,
  buildTable,
  buildTrie,
  descend,
  distancesFrom,
  extractMax,
  hashCode,
  heapify,
  wordsUnder,
} from './structures';

const allSkills = skillGroups.flatMap(({ skills }) => skills);
const colorOf = new Map(
  skillGroups.flatMap(({ skills, color }) => skills.map((skill) => [skill, color] as const)),
);
const scene = (skill: string) => ({ '--scene': colorOf.get(skill) ?? '#EDE8DF' });

interface About {
  ask: Text;
  how: Text;
  cost: Text;
  mine?: { path: string; name: string };
}

/** What the structure answers, in words, beside the structure itself. */
function Stage({ about, side, children }: { about: About; side: ReactNode; children: ReactNode }) {
  return (
    <div className="lab">
      <div className="lab__side">
        <h3>{t(about.ask)}</h3>
        <p>{t(about.how)}</p>
        <p className="lab__cost mono">{t(about.cost)}</p>
        {side}
        {about.mine && (
          <p className="lab__mine">
            {t(copy.mine)}{' '}
            <a href={about.mine.path} target="_blank" rel="noreferrer">
              {`${about.mine.name}\u00a0↗`}
            </a>
          </p>
        )}
      </div>
      <div className="lab__drawing">{children}</div>
    </div>
  );
}

const nodes = (n: number) => `${n} ${t(n === 1 ? copy.graph.node : copy.graph.nodes)}`;
const pairs = graphLinks.map(({ project, skill }) => [project, skill] as const);

/** Skills on a ring, projects inside. A choice spreads outwards as a breadth-first search. */
export function GraphView() {
  const spots = useMemo(() => layOut(), []);
  const at = useMemo(() => new Map(spots.map((spot) => [spot.id, spot])), [spots]);
  const [start, setStart] = useState('TypeScript');
  const steps = useMemo(() => distancesFrom(start, pairs), [start]);
  const layers: string[][] = [];
  for (const [id, step] of steps) (layers[step] ??= []).push(id);
  const missed = spots.filter(({ id }) => !steps.has(id)).length;

  // The dots are small, so a tap anywhere picks the closest one.
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    // Beyond the ring there are only names, so aim at the ring itself.
    const pull = Math.min(1, RING / (Math.hypot(x, y) || 1));
    const far = (spot: { x: number; y: number }) =>
      Math.hypot(spot.x - x * pull, spot.y - y * pull);
    const [closest] = [...spots].sort((a, b) => far(a) - far(b));
    if (closest) setStart(closest.id);
  };

  return (
    <Stage
      about={copy.graph}
      side={
        <>
          <label className="lab__field">
            <span>{t(copy.graph.pick)}</span>
            <select
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
              }}
            >
              {[...allSkills, ...graphProjects].map((id) => (
                <option key={id} value={id}>
                  {nameOf(id)}
                </option>
              ))}
            </select>
          </label>
          <div className="lab__answer" aria-live="polite">
            <p>
              {t(copy.graph.from)} <strong>{nameOf(start)}</strong>
            </p>
            <ol className="net__steps">
              {layers.slice(1).map((ids, i) => (
                <li key={i}>
                  <span className="mono">
                    {i + 1} {t(i ? copy.graph.steps : copy.graph.step)}
                  </span>
                  {i === 0 ? ids.map(nameOf).join(', ') : nodes(ids.length)}
                </li>
              ))}
              {missed > 0 && (
                <li>
                  <span className="mono">∞</span>
                  {t(copy.graph.unreached)}: {nodes(missed)}
                </li>
              )}
            </ol>
          </div>
        </>
      }
    >
      <svg className="net" viewBox="-470 -470 940 940" aria-hidden="true" onPointerUp={pick}>
        <g key={start}>
          {graphLinks.map(({ project, skill, color }) => {
            const a = at.get(project);
            const b = at.get(skill);
            const step = Math.min(steps.get(project) ?? 9, steps.get(skill) ?? 9);
            return (
              a &&
              b && (
                <path
                  key={`${project}/${skill}`}
                  d={`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`}
                  stroke={color}
                  data-step={Math.min(step, 3)}
                />
              )
            );
          })}
        </g>
        {spots.map(({ id, kind, x, y, r, color, angle }) => {
          const step = steps.get(id) ?? 9;
          const left = angle > 90 && angle < 270;
          return (
            <g
              key={id}
              className="net__node"
              data-kind={kind}
              data-step={Math.min(step, 3)}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              style={{ '--wait': `${Math.min(step, 4) * 0.22}s` }}
            >
              <circle r={r} fill={color} />
              {kind === 'skill' ? (
                <text
                  transform={`rotate(${left ? angle + 180 : angle})`}
                  x={left ? -r - 8 : r + 8}
                  textAnchor={left ? 'end' : 'start'}
                  dy="0.35em"
                >
                  {id}
                </text>
              ) : (
                <text y={-r - 6} textAnchor="middle">
                  {nameOf(id)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </Stage>
  );
}

const fullHeap = heapify(allSkills.map((name) => ({ name, weight: projectsUsing(name).length })));

/** A max-heap, drawn as the tree it stands for and as the array it really is. */
export function HeapView() {
  const [heap, setHeap] = useState(fullHeap);
  const [out, setOut] = useState<typeof fullHeap>([]);
  const shown = heap.slice(0, 15);
  const place = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const row = 2 ** level;
    return { x: ((i + 1 - row + 0.5) / row) * 100, y: 10 + level * 26.5, level };
  };
  const top = heap[0];
  return (
    <Stage
      about={copy.heap}
      side={
        <>
          <div className="lab__buttons">
            <button
              type="button"
              className="lab__button"
              disabled={!top}
              onClick={() => {
                const { max, rest } = extractMax(heap);
                if (max) setOut([...out, max]);
                setHeap(rest);
              }}
            >
              {t(copy.heap.take)}
            </button>
            <button
              type="button"
              className="lab__button lab__button--quiet"
              disabled={!out.length}
              onClick={() => {
                setHeap(fullHeap);
                setOut([]);
              }}
            >
              {t(copy.heap.reset)}
            </button>
          </div>
          <div className="lab__answer" aria-live="polite">
            {top ? (
              <p>
                <strong>{top.name}</strong> {projectsUsing(top.name).map(nameOf).join(', ')}
              </p>
            ) : (
              <p>{t(copy.heap.empty)}</p>
            )}
          </div>
          {out.length > 0 && (
            <p>
              {t(copy.heap.out)}: {out.map(({ name, weight }) => `${name} (${weight})`).join(', ')}
            </p>
          )}
        </>
      }
    >
      <div className="heap" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {shown.slice(1).map(({ name }, i) => {
            const child = place(i + 1);
            const parent = place(Math.floor(i / 2));
            return (
              <path
                key={i}
                data-level={child.level}
                d={`M${parent.x} ${parent.y}L${child.x} ${child.y}`}
                data-for={name}
              />
            );
          })}
        </svg>
        {shown.map(({ name, weight }, i) => {
          const { x, y, level } = place(i);
          return (
            <div
              key={name}
              className="heap__node"
              data-level={level}
              style={{ ...scene(name), left: `${x}%`, top: `${y}%` }}
            >
              <b>{weight}</b>
              <span>{name}</span>
            </div>
          );
        })}
      </div>
      <ol className="heap__array mono" aria-hidden="true">
        {shown.map(({ name, weight }, i) => (
          <li key={i} style={scene(name)}>
            <span>{i}</span>
            {weight}
          </li>
        ))}
        {heap.length > 15 && (
          <li className="heap__rest">
            +{heap.length - 15} {t(copy.heap.below)}
          </li>
        )}
      </ol>
    </Stage>
  );
}

const trie = buildTrie(allSkills);

/** Follow the letters: every branch shows the words it leads to. */
export function TrieView() {
  const [typed, setTyped] = useState('');
  const node = descend(trie, typed);
  const branches = node
    ? [...node.next]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([letter, next]) => ({
          letter,
          words: wordsUnder(next),
        }))
    : [];
  const seen = (letter: string) => (letter === ' ' ? '␣' : letter);
  return (
    <Stage
      about={copy.trie}
      side={
        <>
          <label className="lab__field">
            <span>{t(copy.trie.type)}</span>
            <input
              type="text"
              value={typed}
              placeholder="React"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              onChange={(e) => {
                setTyped(e.target.value.slice(0, 24));
              }}
            />
          </label>
          <div className="lab__answer" aria-live="polite">
            {node?.word && (
              <p>
                <strong>{node.word}</strong> {projectsUsing(node.word).map(nameOf).join(', ')}
              </p>
            )}
            {!node && <p>{t(copy.trie.miss)}</p>}
          </div>
        </>
      }
    >
      <div className="trie">
        <ol className="trie__path">
          <li>
            <button
              type="button"
              className="trie__root"
              onClick={() => {
                setTyped('');
              }}
            >
              {t(copy.trie.root)}
            </button>
          </li>
          {[...typed].map((letter, i) => (
            <li key={i}>
              <button
                type="button"
                className="trie__letter"
                data-off={descend(trie, typed.slice(0, i + 1)) ? undefined : ''}
                aria-label={typed.slice(0, i + 1)}
                onClick={() => {
                  setTyped(typed.slice(0, i + 1));
                }}
              >
                {seen(letter)}
              </button>
            </li>
          ))}
        </ol>
        <ul key={typed} className="trie__branches">
          {branches.map(({ letter, words }) => (
            <li key={letter}>
              <button
                type="button"
                className="trie__letter"
                aria-label={`${typed}${letter}`}
                onClick={() => {
                  setTyped(typed + letter);
                }}
              >
                {seen(letter)}
              </button>
              <span className="trie__words">
                {words.map((word) => (
                  <button
                    key={word}
                    type="button"
                    style={scene(word)}
                    onClick={() => {
                      setTyped(word);
                    }}
                  >
                    {word}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Stage>
  );
}

const table = buildTable(allSkills);

/** Seventeen buckets, each with its chain. A click asks for a key and shows the way to it. */
export function HashView() {
  const [key, setKey] = useState('Java');
  const bucket = bucketOf(key);
  const looks = (table[bucket]?.indexOf(key) ?? 0) + 1;
  return (
    <Stage
      about={copy.hash}
      side={
        <div className="lab__answer" aria-live="polite">
          <p className="hash__sum mono">
            hash(“{key}”) = {hashCode(key)}
            <br />
            {hashCode(key)} mod {BUCKETS} = <b>{bucket}</b>
          </p>
          <p>
            {looks} {t(looks === 1 ? copy.hash.foundOne : copy.hash.found)}
          </p>
          <p>
            <strong>{key}</strong> {projectsUsing(key).map(nameOf).join(', ')}
          </p>
        </div>
      }
    >
      <ol className="hash">
        {table.map((chain, i) => (
          <li key={i} data-on={i === bucket ? '' : undefined}>
            <span className="hash__index mono" aria-hidden="true">
              {i}
            </span>
            {chain.map((name, j) => (
              <button
                key={name}
                type="button"
                style={scene(name)}
                aria-pressed={name === key}
                data-passed={i === bucket && j < looks - 1 ? '' : undefined}
                onClick={() => {
                  setKey(name);
                }}
              >
                {name}
              </button>
            ))}
          </li>
        ))}
      </ol>
    </Stage>
  );
}

import { useState } from 'react';
import { skills as copy } from '../../content/home';
import { nameOf } from '../../content/names';
import { projectsUsing, skillGroups } from '../../content/skills';
import { t } from '../../lib/i18n';
import { scene, Stage } from './Stage';
import {
  bucketOf,
  BUCKETS,
  buildTable,
  buildTrie,
  descend,
  extractMax,
  hashCode,
  heapify,
  wordsUnder,
} from './structures';

const allSkills = skillGroups.flatMap(({ skills }) => skills);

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

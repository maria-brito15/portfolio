import { expect, test } from 'vitest';
import { graphLinks } from './skillGraph';
import { skillGroups } from '../../content/skills';
import {
  bucketOf,
  buildTable,
  buildTrie,
  descend,
  distancesFrom,
  extractMax,
  hashCode,
  heapify,
  wordsUnder,
} from './structures';

const skills = skillGroups.flatMap((group) => group.skills);

test('breadth-first search counts the fewest steps and leaves out what it cannot reach', () => {
  const steps = distancesFrom('a', [
    ['a', 'b'],
    ['b', 'c'],
    ['c', 'd'],
    ['a', 'd'],
    ['x', 'y'],
  ]);
  expect(Object.fromEntries(steps)).toEqual({ a: 0, b: 1, d: 1, c: 2 });
  const php = distancesFrom(
    'PHP',
    graphLinks.map(({ project, skill }) => [project, skill] as const),
  );
  expect(php.get('Water Reminder')).toBe(1);
  expect(php.get('Bootstrap')).toBe(2);
});

test('the heap keeps every parent above its children and empties in order', () => {
  const items = [3, 9, 1, 9, 4, 7, 2, 8].map((weight, i) => ({ name: `n${i}`, weight }));
  let heap = heapify(items);
  heap.forEach(({ weight }, i) => {
    for (const child of [heap[2 * i + 1], heap[2 * i + 2]])
      if (child) expect(weight).toBeGreaterThanOrEqual(child.weight);
  });
  const out: number[] = [];
  while (heap.length) {
    const { max, rest } = extractMax(heap);
    if (max) out.push(max.weight);
    heap = rest;
  }
  expect(out).toEqual([9, 9, 8, 7, 4, 3, 2, 1]);
  expect(extractMax([])).toEqual({ max: undefined, rest: [] });
});

test('the trie finds every word by any beginning, and nothing else', () => {
  const trie = buildTrie(skills);
  expect(wordsUnder(trie).sort()).toEqual([...skills].sort());
  const java = descend(trie, 'JAVA');
  expect(java && wordsUnder(java).sort()).toEqual(['Java', 'JavaScript']);
  expect(descend(trie, 'cobol')).toBeUndefined();
});

test('the hash is the one Java uses, and every key is in its bucket', () => {
  expect(hashCode('Java')).toBe(2301506);
  const table = buildTable(skills);
  expect(table.flat()).toHaveLength(skills.length);
  for (const skill of skills) expect(table[bucketOf(skill)]).toContain(skill);
});
